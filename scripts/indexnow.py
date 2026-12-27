"""Manually notify IndexNow about published pages. Never runs during builds."""
import argparse
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

HOST = "bwh.wmzhj.com"
ROOT = "https://" + HOST
KEY_FILE = Path.home() / ".config/bwh-aff-site/indexnow.key"
AGENT = "BWHGuide-IndexNow/1.0 (+https://bwh.wmzhj.com/about/)"
SITEMAP = Path("/var/www/bwh-aff-site/sitemap.xml")


def submit():
    parser = argparse.ArgumentParser(description="手动提交已发布、有实际变化的页面")
    parser.add_argument("paths", nargs="+", help="站内规范路径，如 / 或 /plans/88/。可用 - 从标准输入逐行读取。")
    args = parser.parse_args()
    paths = args.paths if args.paths != ["-"] else [x.strip() for x in sys.stdin if x.strip()]
    pages = list(dict.fromkeys(ROOT + p for p in paths))
    published = {x.text for x in ET.parse(SITEMAP).iterfind(".//{*}loc")}
    if not 0 < len(pages) <= 10000 or not set(pages) <= published:
        parser.error("请使用已上线的 sitemap.xml 中的规范路径，每批 1 至 10000 条")
    key = KEY_FILE.read_text().strip()
    if not re.fullmatch(r"[a-zA-Z0-9-]{8,128}", key):
        parser.error("IndexNow 站点密钥格式不正确")
    location = ROOT + "/" + key + ".txt"
    try:
        with urlopen(Request(location, headers={"User-Agent": AGENT}), timeout=15) as res:
            if res.geturl() != location or res.read(256).strip() != key.encode():
                parser.error("域名验证文件与本机密钥不符")
    except (URLError, TimeoutError):
        parser.error("无法读取域名验证文件")
    body = json.dumps(dict(host=HOST, key=key, keyLocation=location, urlList=pages)).encode()
    request = Request("https://api.indexnow.org/indexnow", data=body,
                      headers={"User-Agent": AGENT, "Content-Type": "application/json; charset=utf-8"})
    try:
        with urlopen(request, timeout=30) as res:
            print(f"IndexNow HTTP {res.status} · {len(pages)} URLs")
            if res.status == 202:
                print("已接收，等待域名验证")
            elif res.status == 200:
                print("已接收，收录状态需另行确认")
            else:
                sys.exit("请核对响应状态")
    except HTTPError as exc:
        sys.exit(f"IndexNow HTTP {exc.code}")
    except (URLError, TimeoutError):
        sys.exit("IndexNow 请求失败，无法确认是否收到")


if __name__ == "__main__":
    submit()
