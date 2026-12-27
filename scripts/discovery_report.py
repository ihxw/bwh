"""Summarize existing Nginx combined logs locally, without storing visitor data."""
import argparse
import gzip
import re
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import urlsplit

BOTS = re.compile(
    r"OAI-SearchBot|ChatGPT-User|GPTBot|Claude-SearchBot|Claude-User|ClaudeBot|"
    r"PerplexityBot|Perplexity-User|Googlebot|GoogleOther|bingbot|Baiduspider|"
    r"YandexBot|Bytespider|DuckDuckBot|Applebot|Sogou web spider|360Spider|PetalBot",
    re.I,
)
REFERRERS = ("chatgpt.com", "perplexity.ai", "claude.ai", "gemini.google.com",
             "deepseek.com", "doubao.com", "yuanbao.tencent.com", "kimi.com",
             "google.com", "bing.com", "baidu.com", "sogou.com", "so.com", "duckduckgo.com")
COMBINED = re.compile(r'"(?:GET|HEAD) ([^ ]+) HTTP/[^"]+" (\d{3}) \S+ "([^"]*)" "([^"]*)"')
PAGE = re.compile(r"/(?:[a-z0-9-]+/)*(?:index\.md)?$")


def main():
    parser = argparse.ArgumentParser(description="按客户端标识汇总已有的访问日志")
    parser.add_argument("logs", type=Path, nargs="*", default=[Path("/var/log/nginx/bwh-access.log")])
    paths, statuses, referrers = defaultdict(set), defaultdict(Counter), Counter()
    for filename in parser.parse_args().logs:
        reader = gzip.open if filename.suffix == ".gz" else open
        with reader(filename, "rt", errors="replace") as log:
            for line in log:
                found = COMBINED.search(line)
                if not found:
                    continue
                uri, status, referer, ua = found.groups()
                if "BWH-Local-Audit" in ua or "BWHGuide-" in ua:
                    continue
                path = uri.partition("?")[0]
                bot = BOTS.search(ua)
                code = int(status)
                if bot:
                    name = bot[0].lower()
                    statuses[name][code // 100] += 1
                    if (200 <= code < 300 or code == 304) and PAGE.fullmatch(path):
                        paths[name].add(path.removesuffix("index.md"))
                elif PAGE.fullmatch(path) and code == 200:
                    try:
                        host = urlsplit(referer).hostname or ""
                    except ValueError:
                        continue
                    for source in REFERRERS:
                        if host == source or host.endswith("." + source):
                            referrers[source] += 1
                            break
    print("只统计到达源站的请求。客户端名称来自 User-Agent，无法证明身份和收录状态。")
    print("名称                     2xx    3xx    4xx    5xx    成功访问的不同页面")
    for name in sorted(statuses):
        print(f"{name:21s}", *(f"{statuses[name][i]:6d}" for i in range(2, 6)), f"{len(paths[name]):8d}")
    print("带搜索或 AI 来源的页面请求", sum(referrers.values()))
    for source, count in referrers.most_common():
        print(source, count)


if __name__ == "__main__":
    main()
