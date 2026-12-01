#!/usr/bin/env python3
"""
Pipeline cá nhân: cào -> dịch bằng Muse Code -> đóng gói TruyenPro JSON -> git push
Chạy trên laptop của bạn (nơi bạn tự kiểm soát tài khoản GitHub của mình):

pip install requests beautifulsoup4
# cài Muse Code trước: xem https://dev.meta.ai/docs/muse-code
python pipeline.py --start 1 --end 3 --repo-dir /duong/dan/repo-truyenpro

Các bước:
1. Chạy scrape_qidian.py để lấy raw/chuong-XXX.txt (chỉ chương free)
2. Với mỗi chương raw chưa dịch: gọi `muse exec` dịch theo glossary.md -> vi/chuong-XXX.md
3. Chuyển vi/*.md -> <repo>/data/truong-sinh-tu-tien-tu-thien-dao-thu-can-bat-dau/chap-N.json
4. Chạy generate_stories.py của repo (nếu có) để cập nhật stories.json
5. git add + commit + push (bạn tự xác nhận trước khi push nếu thêm --push)
"""
import argparse, json, re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).parent
STORY_ID = "truong-sinh-tu-tien-tu-thien-dao-thu-can-bat-dau"
STORY_TITLE = "Trường Sinh Tu Tiên Từ Thiên Đạo Thù Cần Bắt Đầu"

def run(cmd, cwd=None, check=True):
print(">", " ".join(map(str, cmd)))
r = subprocess.run(cmd, cwd=cwd, text=True)
if check and r.returncode!= 0:
sys.exit(f"Lệnh thất bại: {cmd}")
return r.returncode

def translate_chapter(raw_file: Path, vi_file: Path):
prompt = (
f"Dịch file {raw_file.name} trong thư mục raw/ sang tiếng Việt, "
f"dùng glossary.md để thống nhất tên riêng và thuật ngữ, "
f"giữ nguyên định dạng bảng, văn phong tiên hiệp mượt mà, "
f"lưu kết quả vào vi/{vi_file.name} với dòng đầu là '# Chương N: <tiêu đề đã dịch>'. "
f"Không thêm bình luận, chỉ dịch nội dung chương."
)
run(["muse", "exec", prompt], cwd=HERE)

def md_to_json(md_file: Path, out_file: Path, chapter_number: int):
lines = md_file.read_text(encoding="utf-8").splitlines()
title = lines[0].lstrip("# ").strip() if lines else f"Chương {chapter_number}"
title = re.sub(r"^\s*[#>*\-]+\s*", "", title)
paras = [l.strip() for l in lines[1:] if l.strip()]
data = {"id": f"chap-{chapter_number}", "chapterNumber": chapter_number,
"title": title, "content": paras}
out_file.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
print(f" -> {out_file.name}: {title} ({len(paras)} đoạn)")

def main():
ap = argparse.ArgumentParser()
ap.add_argument("--start", type=int, default=1)
ap.add_argument("--end", type=int, default=3)
ap.add_argument("--repo-dir", required=True, help="Thư mục repo TruyenPro trên máy bạn")
ap.add_argument("--push", action="store_true", help="Tự git push sau khi đóng gói")
ap.add_argument("--skip-scrape", action="store_true")
args = ap.parse_args()

repo = Path(args.repo_dir).expanduser().resolve()
if not (repo / "data").exists():
sys.exit(f"Không thấy thư mục data/ trong {repo}")

if not args.skip_scrape:
run([sys.executable, str(HERE / "scrape_qidian.py"),
"--start", str(args.start), "--end", str(args.end)], cwd=HERE)

vi_dir = HERE / "vi"; vi_dir.mkdir(exist_ok=True)
out_dir = repo / "data" / STORY_ID; out_dir.mkdir(parents=True, exist_ok=True)

for n in range(args.start, args.end + 1):
raw = HERE / "raw" / f"chuong-{n:03d}.txt"
vi = vi_dir / f"chuong-{n:03d}.md"
if not raw.exists():
print(f"[{n}] Chưa có raw, bỏ qua"); continue
if not vi.exists():
print(f"[{n}] Dịch bằng Muse Code...")
translate_chapter(raw, vi)
if vi.exists():
md_to_json(vi, out_dir / f"chap-{n}.json", n)

gen = repo / "generate_stories.py"
if gen.exists():
run([sys.executable, str(gen)], cwd=repo, check=False)

run(["git", "add", f"data/{STORY_ID}", "data/stories.json"], cwd=repo, check=False)
run(["git", "status", "--short"], cwd=repo, check=False)
if args.push:
run(["git", "commit", "-m", f"Add {STORY_TITLE} chapters {args.start}-{args.end} (personal reading)"], cwd=repo, check=False)
run(["git", "push"], cwd=repo)
else:
print("\nChưa push. Kiểm tra xong chạy: git commit -am '...' && git push")

if __name__ == "__main__":
main()
