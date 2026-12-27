"""Refresh the local catalog snapshot. Leave the old snapshot intact on any error."""
import json
import re
import subprocess
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

def fetch(path):
    return subprocess.check_output(["curl","-fsSL","--max-time","25","--retry","2","https://bwh88.net/"+path], text=True)

catalog = json.loads(fetch("order/catalog.json"))
if catalog["schema_version"] != 1:
    raise ValueError("Review catalog schema")
# Preserve per-datacenter peering declarations. Never infer a carrier from a tier.
def networks_for(dc):
    parts = dc['desc'].removeprefix('Datacenter feature highlight: ').split(', ')
    omit = {'AMD', 'AMD+NVMe', 'AMD-F+NVMe', 'SLA AMD+NVMe', 'Manhattan location',
            'Hurricane Electric FMT2 datacenter'}
    rename = {
        'Local/Canadian peering': '加拿大本地互联', 'local peering': '本地互联',
        'CN2 GIA peering': 'China Telecom CN2 GIA', 'Facebook peering': 'Facebook',
        'China Mobile peering': 'China Mobile', 'Softbank peering': 'SoftBank',
        'Softbank': 'SoftBank', 'AS10099 China Unicom Premium peering': 'China Unicom Premium',
        'AS1299/Arelion': 'Arelion AS1299', 'DECIX': 'DE-CIX', 'ANY2IX': 'Any2 IX',
    }
    peers = []
    for value in parts:
        if value in omit:
            continue
        if value == 'Includes direct local peering with DU and Etisalat networks':
            peers.extend(['du', 'Etisalat'])
        else:
            peers.append(rename.get(value, value))
    if not peers or not dc['name']:
        raise ValueError("No network data for " + dc['id'])
    return {'facility':dc['name'], 'peers':peers}

networks = {d['id']:networks_for(d) for city in catalog['locations'] for d in city['datacenters']}
plans = {}
for item in catalog["offers"]:
    price, spec = item["price"], item["specifications"]
    pid = item["product_id"]
    if not isinstance(pid, int) or price["currency"] != "USD" or price["amount_cents"] <= 0:
        raise ValueError(pid)
    dc = item["location"]["datacenter_id"]
    months = {"monthly":1, "quarterly":3, "semiannually":6, "annually":12}[price["billing_period"]]
    tier = {"basic":"basic", "ecommerce":"pro", "ecommerce-sla-elevated":"sla", "ultra":dc}.get(item["tier_ids"][0])
    info = dict(id=pid, group=tier, disk=spec["storage_gb"], ram=spec["ram_mb"],
                cpu=spec["vcpu_count"], traffic=spec["transfer_gb_per_month"], port=spec["port_speed_mbps"])
    plan = plans.setdefault(pid, {**info, "prices":{}, "locations":[], "unavailable":{}})
    if any(plan[k] != v for k,v in info.items()) or plan["prices"].setdefault(months, price["amount_cents"]) != price["amount_cents"]:
        raise ValueError(f"Location-specific price or configuration for {pid}")
    if dc not in plan["locations"]:
        plan["locations"].append(dc)
    if not item["available"]:
        plan["unavailable"].setdefault(months, []).append(dc)

dubai = fetch("dubai-vps.php")
count = 0
for block in dubai.split("<h2>DUBAI ")[1:]:
    def number(pattern):
        return int(re.search(pattern,block).group(1))
    pid = number(r"pid=(\d+)")
    plans[pid] = dict(id=pid, group="dubai", disk=number(r"SSD: (\d+)"), ram=1024*number(r"RAM: (\d+)"),
        cpu=number(r"CPU: (\d+)"), traffic=number(r"Transfer: (\d+)"), port=1000*number(r"Link speed: (\d+)"),
        prices={1:number(r"\$(\d+)\.")*100+number(r"\.\b(\d\d)/month")}, locations=["AEDXB_1"],unavailable={})
    count += 1
if count != 6 or len(plans)<40:
    raise ValueError("Incomplete response")
used = {dc for plan in plans.values() for dc in plan['locations']}
if used - networks.keys():
    raise ValueError("Missing datacenter details: " + str(used - networks.keys()))
data = {"date":datetime.now(ZoneInfo("Asia/Shanghai")).date().isoformat(), "plans":[plans[k] for k in sorted(plans)],
        "networks":{key:networks[key] for key in sorted(used)}}
out = Path("src/data/catalog.json")
# Keep lastmod tied to actual offer changes, independently of the last check.
if out.exists():
    old = json.loads(out.read_text())
    old_by_id = {p["id"]: p for p in old["plans"]}
    changed_dc = {k for k in used if old.get("networks", {}).get(k) != networks[k]}
    stamps = {}
    for p in data["plans"]:
        pid = p["id"]
        if p == old_by_id.get(pid) and not changed_dc.intersection(p["locations"]):
            last = old.get("lastChange", {}).get(str(pid), old["date"])
            if last != data["date"]:
                stamps[str(pid)] = last
    if stamps:
        data["lastChange"] = stamps
    if data["plans"] == old["plans"] and not changed_dc:
        last = old.get("catalogChanged", old["date"])
        if last != data["date"]:
            data["catalogChanged"] = last
out.parent.mkdir(exist_ok=True)
out.with_suffix(".tmp").write_text(json.dumps(data, ensure_ascii=False,indent=2)+"\n")
out.with_suffix(".tmp").replace(out)
print(data["date"],len(plans),"plans")
