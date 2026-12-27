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
data = {"date":datetime.now(ZoneInfo("Asia/Shanghai")).date().isoformat(), "plans":[plans[k] for k in sorted(plans)]}
out = Path("src/data/catalog.json")
# Keep lastmod tied to actual offer changes, independently of the last check.
if out.exists():
    old = json.loads(out.read_text())
    old_by_id = {p["id"]: p for p in old["plans"]}
    stamps = {}
    for p in data["plans"]:
        pid = p["id"]
        if p == old_by_id.get(pid):
            last = old.get("lastChange", {}).get(str(pid), old["date"])
            if last != data["date"]:
                stamps[str(pid)] = last
    if stamps:
        data["lastChange"] = stamps
    if data["plans"] == old["plans"]:
        last = old.get("catalogChanged", old["date"])
        if last != data["date"]:
            data["catalogChanged"] = last
out.parent.mkdir(exist_ok=True)
out.with_suffix(".tmp").write_text(json.dumps(data, ensure_ascii=False,indent=2)+"\n")
out.with_suffix(".tmp").replace(out)
print(data["date"],len(plans),"plans")
