#!/usr/bin/env python3
"""
Cào chương free của bộ 长生修仙从天道酬勤开始 (Lý Trường Xuyên) từ m.qidian.com
Chạy trên laptop của bạn:
  pip install requests beautifulsoup4
  python scrape_qidian.py --start 1 --end 89

- Chỉ lấy chương ghi "免费" (free) trên mục lục.
- Có delay + retry + resume (bỏ qua chương đã tải).
- Lưu raw text vào thư mục raw/chuong-XXX.txt
Sau đó dùng Muse Code (muse exec) + glossary.md để dịch từng chương.
"""
import argparse, json, re, time, sys
from pathlib import Path

try:
    import requests
    from bs4 import BeautifulSoup
except ImportError:
    sys.exit("Thiếu thư viện. Chạy: pip install requests beautifulsoup4")

BOOK_ID = "1051105695"
CATALOG_URL = f"https://m.qidian.com/book/{BOOK_ID}/catalog/"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
    "Accept-Language": "zh-CN,zh;q=0.9",
}
OUT = Path(__file__).parent / "raw"
OUT.mkdir(exist_ok=True)

def fetch(url, tries=3):
    for i in range(tries):
        try:
            r = requests.get(url, headers=HEADERS, timeout=30)
            if r.status_code == 200:
                r.encoding = "utf-8"
                return r.text
            print(f"  HTTP {r.status_code}, thử lại {i+1}/{tries}")
        except Exception as e:
            print(f"  Lỗi {e}, thử lại {i+1}/{tries}")
        time.sleep(2 * (i + 1))
    return None

def get_catalog():
    html = fetch(CATALOG_URL)
    if not html:
        sys.exit("Không tải được mục lục")
    soup = BeautifulSoup(html, "html.parser")
    chapters = []
    for a in soup.find_all("a", href=re.compile(rf"/chapter/{BOOK_ID}/\d+")):
        title = a.get_text(" ", strip=True)
        href = a["href"]
        if href.startswith("/"):
            href = "https://m.qidian.com" + href
        chapters.append({"title": title, "url": href})
    # khử trùng, giữ thứ tự
    seen, uniq = set(), []
    for c in chapters:
        if c["url"] not in seen:
            seen.add(c["url"]); uniq.append(c)
    return uniq

def extract_text(html):
    soup = BeautifulSoup(html, "html.parser")
    paras = []
    for p in soup.find_all("p"):
        t = p.get_text("", strip=True)
        if t:
            paras.append(t)
    return paras

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--start", type=int, default=1)
    ap.add_argument("--end", type=int, default=89)
    ap.add_argument("--delay", type=float, default=1.5)
    args = ap.parse_args()

    catalog = get_catalog()
    print(f"Mục lục: {len(catalog)} chương")
    (OUT.parent / "catalog.json").write_text(
        json.dumps(catalog, ensure_ascii=False, indent=2), encoding="utf-8")

    for idx, ch in enumerate(catalog, start=1):
        if idx < args.start or idx > args.end:
            continue
        if "免费" not in ch["title"] and "App免费" not in ch["title"]:
            print(f"[{idx}] Bỏ qua (không free): {ch['title']}")
            continue
        out_file = OUT / f"chuong-{idx:03d}.txt"
        if out_file.exists() and out_file.stat().st_size > 500:
            print(f"[{idx}] Đã có, bỏ qua")
            continue
        print(f"[{idx}] {ch['title']}")
        html = fetch(ch["url"])
        if not html:
            print("  -> thất bại, sẽ thử lại lần chạy sau")
            continue
        paras = extract_text(html)
        if len(paras) < 10:
            print(f"  -> chỉ lấy được {len(paras)} đoạn, có thể bị chặn")
            continue
        out_file.write_text(ch["title"] + "\n\n" + "\n\n".join(paras), encoding="utf-8")
        print(f"  -> OK {len(paras)} đoạn")
        time.sleep(args.delay)

if __name__ == "__main__":
    main()
