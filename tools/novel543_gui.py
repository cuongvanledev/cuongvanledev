import csv
import json
import os
import re
import sys
import time
import traceback
from datetime import datetime
from pathlib import Path
from urllib.parse import urljoin

from PyQt6.QtCore import QThread, pyqtSignal
from PyQt6.QtWidgets import (
    QApplication, QMainWindow, QWidget, QVBoxLayout, QHBoxLayout,
    QGridLayout, QGroupBox, QLabel, QLineEdit, QDoubleSpinBox,
    QPushButton, QTreeWidget, QTreeWidgetItem, QFileDialog, QMessageBox,
    QPlainTextEdit, QProgressBar, QSplitter, QHeaderView
)
from playwright.sync_api import sync_playwright, TimeoutError as PlaywrightTimeoutError


APP_NAME = "Novel543 Crawler Studio"
DEFAULT_URL = "https://www.novel543.com/0722693786/dir"
DEFAULT_OUTPUT = r"D:\Create_tools\truyen-covert-json\truyen"
CHAPTER_SELECTOR = ".chapter-content h1"
PARAGRAPH_SELECTOR = ".chapter-content .content > p"


def extract_book_id(url: str) -> str:
    match = re.search(r"novel543\.com/(\d+)", url, re.I)
    return match.group(1) if match else "novel543"


def is_challenge_text(text: str) -> bool:
    text = (text or "").lower()
    markers = (
        "performing security verification",
        "security verification",
        "just a moment",
        "verify you are not a bot",
        "checking your browser",
        "attention required",
        "cf-challenge",
    )
    return any(marker in text for marker in markers)


def clean_chapter_title(title: str) -> str:
    return re.sub(r"\s*\(\d+\s*/\s*\d+\)\s*$", "", (title or "")).strip()


class CrawlerWorker(QThread):
    log_signal = pyqtSignal(str)
    status_signal = pyqtSignal(str)
    chapters_signal = pyqtSignal(list)
    progress_signal = pyqtSignal(int, int, str)
    finished_signal = pyqtSignal(str)
    error_signal = pyqtSignal(str)
    paused_signal = pyqtSignal(bool)

    def __init__(
        self,
        task: str,
        url: str,
        chapters=None,
        delay: float = 2.0,
        output_root: str = DEFAULT_OUTPUT,
        profile_dir: str = "chrome_profile",
        parent=None,
    ):
        super().__init__(parent)
        self.task = task
        self.url = url
        self.chapters = chapters or []
        self.delay = delay
        self.output_root = output_root
        self.profile_dir = profile_dir
        self._pause_requested = False
        self._stop_requested = False
        self._browser_page = None

    def request_pause(self):
        self._pause_requested = True

    def request_resume(self):
        self._pause_requested = False

    def request_stop(self):
        self._stop_requested = True
        self._pause_requested = False

    def check_controls(self):
        while self._pause_requested and not self._stop_requested:
            self.status_signal.emit(
                "Đang tạm dừng. Nhấn Tiếp tục để chạy tiếp; Chrome vẫn được giữ mở."
            )
            self.msleep(250)
        if self._stop_requested:
            raise InterruptedError("Đã dừng theo yêu cầu.")

    def wait_for_page_ready(self, page, purpose: str, timeout_ms: int = 180000):
        """Chờ người dùng tự hoàn tất challenge; không tự giải CAPTCHA."""
        challenge_announced = False
        deadline = time.monotonic() + timeout_ms / 1000
        self.status_signal.emit(f"Đang kiểm tra trang ({purpose})...")
        while True:
            self.check_controls()
            remaining_ms = int((deadline - time.monotonic()) * 1000)
            if remaining_ms <= 0:
                if challenge_announced:
                    raise RuntimeError(
                        "Hết thời gian chờ xác minh bảo mật. "
                        "Hãy hoàn tất xác minh thủ công trong Chrome rồi thử lại."
                    )
                raise RuntimeError(
                    f"Hết thời gian chờ trang {purpose} tải nội dung."
                )

            try:
                body = page.locator("body").inner_text(
                    timeout=min(5000, remaining_ms)
                )
            except PlaywrightTimeoutError:
                body = ""

            challenge = is_challenge_text(body)
            if challenge:
                if not challenge_announced:
                    self.log_signal.emit(
                        "Cloudflare/security challenge được phát hiện. "
                        "Hãy xác minh thủ công trong cửa sổ Chrome."
                    )
                    self.status_signal.emit(
                        "Đang chờ bạn xác minh Cloudflare trong Chrome..."
                    )
                    challenge_announced = True
                page.wait_for_timeout(min(1500, remaining_ms))
                continue

            if challenge_announced:
                self.log_signal.emit(
                    "Trang không còn hiển thị challenge; đang kiểm tra nội dung."
                )
                challenge_announced = False

            if purpose == "mục lục":
                book_id = extract_book_id(self.url)
                try:
                    found = page.locator(
                        f'a[href*="/{book_id}/"]'
                    ).count()
                except Exception:
                    found = 0
                if found:
                    return
            else:
                try:
                    page.wait_for_selector(
                        CHAPTER_SELECTOR,
                        timeout=min(1500, remaining_ms),
                    )
                    return
                except PlaywrightTimeoutError:
                    pass

            remaining_ms = int((deadline - time.monotonic()) * 1000)
            if remaining_ms > 0:
                page.wait_for_timeout(min(1000, remaining_ms))

    def open_browser(self, playwright):
        profile = Path(self.profile_dir).resolve()
        profile.mkdir(parents=True, exist_ok=True)
        self.log_signal.emit(f"Chrome profile: {profile}")
        context = playwright.chromium.launch_persistent_context(
            user_data_dir=str(profile),
            headless=False,
            channel="chrome",
            viewport={"width": 1365, "height": 900},
        )
        page = context.new_page()
        self._browser_page = page
        return context, page

    def run(self):
        try:
            with sync_playwright() as p:
                context, page = self.open_browser(p)
                try:
                    if self.task == "fetch":
                        result = self.fetch_chapters(page)
                        self.chapters_signal.emit(result)
                        self.finished_signal.emit("fetch")
                    elif self.task == "download":
                        folder = self.download_chapters(page)
                        self.finished_signal.emit(folder)
                finally:
                    try:
                        context.close()
                    except Exception:
                        pass
        except InterruptedError as exc:
            self.status_signal.emit(str(exc))
            self.finished_signal.emit("stopped")
        except Exception as exc:
            detail = (
                f"{type(exc).__name__}: {exc}\n\n"
                f"Traceback:\n{traceback.format_exc()}"
            )
            self.error_signal.emit(detail)

    def fetch_chapters(self, page):
        self.log_signal.emit(f"Mở mục lục: {self.url}")
        page.goto(self.url, wait_until="domcontentloaded", timeout=60000)
        self.wait_for_page_ready(page, "mục lục")

        book_id = extract_book_id(self.url)
        items = page.evaluate(
            """(bookId) => {
                const map = new Map();
                const links = document.querySelectorAll(`a[href*="/${bookId}/"]`);
                for (const a of links) {
                    const title = (a.textContent || "").trim();
                    const href = a.href;
                    if (/^第\\d+章/.test(title) && !href.endsWith("/dir")) {
                        map.set(href, title);
                    }
                }
                return [...map.entries()].map(([url, title]) => ({title, url}));
            }""",
            book_id,
        )
        self.log_signal.emit(f"Tìm thấy {len(items)} link chương.")
        return items

    def download_chapters(self, page):
        book_id = extract_book_id(self.url)
        story_folder = Path(self.output_root) / book_id
        story_folder.mkdir(parents=True, exist_ok=True)
        total = len(self.chapters)
        self.log_signal.emit(
            f"Bắt đầu tải {total} chương; lưu tại: {story_folder}"
        )

        for index, chapter in enumerate(self.chapters):
            self.check_controls()
            chapter_number = index + 1
            number_match = re.search(r"第\s*(\d+)\s*章", chapter.get("title", ""))
            if number_match:
                chapter_number = int(number_match.group(1))

            group_start = ((chapter_number - 1) // 30) * 30 + 1
            group_end = min(group_start + 29, total)
            destination = story_folder / f"Chuong_{group_start}-{group_end}"
            destination.mkdir(parents=True, exist_ok=True)
            output_path = destination / f"chapter_{chapter_number}.json"

            if output_path.exists():
                try:
                    existing = json.loads(output_path.read_text(encoding="utf-8"))
                    if existing.get("content"):
                        self.log_signal.emit(
                            f"[{index + 1}/{total}] Bỏ qua chương đã có: {output_path.name}"
                        )
                        self.progress_signal.emit(
                            index + 1, total, chapter.get("title", "")
                        )
                        continue
                except Exception:
                    self.log_signal.emit(
                        f"File {output_path.name} lỗi/không hợp lệ; sẽ tải lại."
                    )

            self.check_controls()
            chapter_url = chapter["url"]
            self.log_signal.emit(
                f"[{index + 1}/{total}] Mở {chapter_url} - {chapter.get('title', '')}"
            )
            page.goto(chapter_url, wait_until="domcontentloaded", timeout=60000)
            self.wait_for_page_ready(page, "chương")

            combined_text = []
            first_title = ""
            visited = set()

            for _ in range(20):
                self.check_controls()
                current_url = page.url
                if current_url in visited:
                    break
                visited.add(current_url)

                self.wait_for_page_ready(page, "chương")
                extracted = page.evaluate(
                    """() => {
                        const h1 = document.querySelector(".chapter-content h1");
                        const paragraphs = Array.from(
                            document.querySelectorAll(".chapter-content .content > p")
                        ).map(p => (p.innerText || "").trim()).filter(Boolean);
                        return {
                            title: h1 ? h1.innerText.trim() : "",
                            paragraphs,
                            body: (document.body?.innerText || "").toLowerCase()
                        };
                    }"""
                )

                if is_challenge_text(extracted.get("body", "")):
                    self.log_signal.emit("Challenge xuất hiện khi đọc chương; chờ xác minh.")
                    self.wait_for_page_ready(page, "chương")
                    continue

                if not first_title:
                    first_title = clean_chapter_title(extracted.get("title", ""))

                for paragraph in extracted.get("paragraphs", []):
                    if "溫馨提示:" in paragraph or "温馨提示:" in paragraph:
                        continue
                    combined_text.append(paragraph)

                page_info = page.evaluate(
                    """() => {
                        const h1 = document.querySelector(".chapter-content h1");
                        const title = h1 ? h1.innerText : "";
                        const scripts = Array.from(document.scripts)
                            .map(script => script.textContent || "").join("\\n");
                        const match = scripts.match(/nextUrl\\s*=\\s*['"]([^'"]+)['"]/);
                        return {title, nextUrl: match ? match[1] : null};
                    }"""
                )
                split_match = re.search(
                    r"\((\d+)\s*/\s*(\d+)\)", page_info.get("title", "")
                )
                if not (
                    split_match
                    and int(split_match.group(1)) < int(split_match.group(2))
                    and page_info.get("nextUrl")
                ):
                    break

                next_url = urljoin(page.url, page_info["nextUrl"])
                if not next_url or next_url in visited:
                    break
                page.goto(next_url, wait_until="domcontentloaded", timeout=60000)
                self.wait_for_page_ready(page, "chương")

            if not combined_text:
                raise RuntimeError(
                    f"Không trích xuất được nội dung chương: {chapter_url}. "
                    "Có thể website đã đổi cấu trúc HTML hoặc nội dung chưa tải xong."
                )

            clean_title = first_title or clean_chapter_title(chapter.get("title", ""))
            content = [clean_title]
            content.extend(text for text in combined_text if text != clean_title)

            data = {
                "id": f"chap-{chapter_number}",
                "mangaId": book_id,
                "chapterNumber": chapter_number,
                "title": clean_title,
                "createdAt": datetime.now().isoformat(timespec="seconds"),
                "nextChapter": chapter_number + 1 if chapter_number < total else None,
                "prevChapter": chapter_number - 1 if chapter_number > 1 else None,
                "content": content,
            }
            output_path.write_text(
                json.dumps(data, ensure_ascii=False, indent=2),
                encoding="utf-8",
            )
            self.log_signal.emit(
                f"[{chapter_number}/{total}] Đã lưu {output_path} ({len(content)} mục)"
            )
            self.progress_signal.emit(index + 1, total, clean_title)

            if index + 1 < total:
                remaining = self.delay
                while remaining > 0:
                    self.check_controls()
                    step = min(0.25, remaining)
                    self.msleep(int(step * 1000))
                    remaining -= step

        return str(story_folder)


class Novel543Window(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle(APP_NAME)
        self.resize(1120, 760)
        self.chapters = []
        self.worker = None
        self.log_path = Path(__file__).resolve().parent / "logs" / "novel543.log"
        self.log_path.parent.mkdir(parents=True, exist_ok=True)
        self._build_ui()
        self.append_log("Tool đã khởi động.")

    def _build_ui(self):
        central = QWidget()
        self.setCentralWidget(central)
        root = QVBoxLayout(central)

        config = QGroupBox("Cấu hình")
        grid = QGridLayout(config)
        self.url_edit = QLineEdit(DEFAULT_URL)
        self.output_edit = QLineEdit(DEFAULT_OUTPUT)
        self.delay_spin = QDoubleSpinBox()
        self.delay_spin.setRange(0, 120)
        self.delay_spin.setSingleStep(0.5)
        self.delay_spin.setValue(2.0)
        self.profile_edit = QLineEdit(
            str(Path(__file__).resolve().parent / "chrome_profile")
        )
        self.browse_output_btn = QPushButton("Chọn...")
        self.browse_profile_btn = QPushButton("Chọn...")
        self.fetch_btn = QPushButton("Lấy link chương")
        self.fetch_btn.setObjectName("primary")
        grid.addWidget(QLabel("URL mục lục:"), 0, 0)
        grid.addWidget(self.url_edit, 0, 1, 1, 3)
        grid.addWidget(self.fetch_btn, 0, 4)
        grid.addWidget(QLabel("Thư mục lưu:"), 1, 0)
        grid.addWidget(self.output_edit, 1, 1, 1, 3)
        grid.addWidget(self.browse_output_btn, 1, 4)
        grid.addWidget(QLabel("Chrome profile:"), 2, 0)
        grid.addWidget(self.profile_edit, 2, 1, 1, 3)
        grid.addWidget(self.browse_profile_btn, 2, 4)
        grid.addWidget(QLabel("Nghỉ giữa chương (giây):"), 3, 0)
        grid.addWidget(self.delay_spin, 3, 1)
        root.addWidget(config)

        status_row = QHBoxLayout()
        self.status_label = QLabel("Sẵn sàng.")
        self.progress = QProgressBar()
        self.progress.setRange(0, 100)
        self.progress.setValue(0)
        status_row.addWidget(self.status_label, 1)
        status_row.addWidget(self.progress, 1)
        root.addLayout(status_row)

        splitter = QSplitter()
        self.chapter_tree = QTreeWidget()
        self.chapter_tree.setColumnCount(3)
        self.chapter_tree.setHeaderLabels(["#", "Tên chương", "URL"])
        self.chapter_tree.setColumnWidth(0, 55)
        self.chapter_tree.setColumnWidth(1, 330)
        self.chapter_tree.header().setSectionResizeMode(2, QHeaderView.ResizeMode.Stretch)
        self.log_view = QPlainTextEdit()
        self.log_view.setReadOnly(True)
        self.log_view.setMaximumBlockCount(5000)
        log_box = QWidget()
        log_layout = QVBoxLayout(log_box)
        log_layout.setContentsMargins(0, 0, 0, 0)
        log_layout.addWidget(QLabel("Nhật ký hoạt động"))
        log_layout.addWidget(self.log_view)
        splitter.addWidget(self.chapter_tree)
        splitter.addWidget(log_box)
        splitter.setSizes([650, 420])
        root.addWidget(splitter, 1)

        buttons = QHBoxLayout()
        self.download_btn = QPushButton("Tải JSON chương")
        self.pause_btn = QPushButton("Tạm dừng")
        self.resume_btn = QPushButton("Tiếp tục")
        self.stop_btn = QPushButton("Dừng")
        self.pause_btn.setEnabled(False)
        self.resume_btn.setEnabled(False)
        self.stop_btn.setEnabled(False)
        self.export_txt_btn = QPushButton("Xuất TXT")
        self.export_csv_btn = QPushButton("Xuất CSV")
        self.export_json_btn = QPushButton("Xuất JSON")
        self.copy_btn = QPushButton("Copy URL")
        self.log_btn = QPushButton("Mở log")
        for widget in (
            self.download_btn, self.pause_btn, self.resume_btn, self.stop_btn,
            self.export_txt_btn, self.export_csv_btn, self.export_json_btn,
            self.copy_btn, self.log_btn,
        ):
            buttons.addWidget(widget)
        root.addLayout(buttons)

        self.fetch_btn.clicked.connect(self.start_fetch)
        self.download_btn.clicked.connect(self.start_download)
        self.pause_btn.clicked.connect(self.pause_worker)
        self.resume_btn.clicked.connect(self.resume_worker)
        self.stop_btn.clicked.connect(self.stop_worker)
        self.browse_output_btn.clicked.connect(self.choose_output)
        self.browse_profile_btn.clicked.connect(self.choose_profile)
        self.export_txt_btn.clicked.connect(lambda: self.export("txt"))
        self.export_csv_btn.clicked.connect(lambda: self.export("csv"))
        self.export_json_btn.clicked.connect(lambda: self.export("json"))
        self.copy_btn.clicked.connect(self.copy_urls)
        self.log_btn.clicked.connect(self.open_log)

        self.setStyleSheet("""
            QMainWindow, QWidget { background: #171a21; color: #e6e8ee; }
            QGroupBox { border: 1px solid #3a4050; border-radius: 8px;
                        margin-top: 10px; padding: 10px; font-weight: 600; }
            QGroupBox::title { subcontrol-origin: margin; left: 12px; padding: 0 5px; }
            QLineEdit, QPlainTextEdit, QTreeWidget, QDoubleSpinBox {
                background: #202530; color: #edf0f6; border: 1px solid #3a4050;
                border-radius: 5px; padding: 6px; selection-background-color: #874047;
            }
            QPushButton { background: #303746; border: 1px solid #485164;
                          border-radius: 5px; padding: 7px 10px; }
            QPushButton:hover { background: #414b60; }
            QPushButton:disabled { color: #777e8c; background: #252a34; }
            QPushButton#primary { background: #8b303b; border-color: #a64a55; }
            QPushButton#primary:hover { background: #a33b48; }
            QHeaderView::section { background: #292f3b; padding: 6px; border: 0; }
            QProgressBar { border: 1px solid #3a4050; border-radius: 5px;
                           text-align: center; background: #202530; }
            QProgressBar::chunk { background: #8b303b; border-radius: 4px; }
        """)

    def append_log(self, message):
        stamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        line = f"[{stamp}] {message}"
        self.log_view.appendPlainText(line)
        try:
            with self.log_path.open("a", encoding="utf-8") as file:
                file.write(line + "\n")
        except OSError:
            pass

    def choose_output(self):
        folder = QFileDialog.getExistingDirectory(self, "Chọn thư mục lưu truyện")
        if folder:
            self.output_edit.setText(folder)

    def choose_profile(self):
        folder = QFileDialog.getExistingDirectory(self, "Chọn Chrome profile")
        if folder:
            self.profile_edit.setText(folder)

    def worker_busy(self):
        return self.worker is not None and self.worker.isRunning()

    def prepare_worker(self, worker):
        self.worker = worker
        worker.log_signal.connect(self.append_log)
        worker.status_signal.connect(self.status_label.setText)
        worker.progress_signal.connect(self.update_progress)
        worker.error_signal.connect(self.worker_error)
        worker.finished_signal.connect(self.worker_finished)
        worker.chapters_signal.connect(self.show_chapters)
        worker.start()
        self.set_running_ui(True)

    def start_fetch(self):
        if self.worker_busy():
            return
        url = self.url_edit.text().strip()
        if not url.startswith(("http://", "https://")):
            QMessageBox.warning(self, "URL không hợp lệ", "Vui lòng nhập URL http/https.")
            return
        self.chapter_tree.clear()
        self.chapters = []
        self.progress.setValue(0)
        worker = CrawlerWorker(
            "fetch", url, output_root=self.output_edit.text().strip(),
            profile_dir=self.profile_edit.text().strip()
        )
        self.append_log(f"Bắt đầu lấy mục lục: {url}")
        self.prepare_worker(worker)

    def start_download(self):
        if self.worker_busy():
            return
        if not self.chapters:
            QMessageBox.information(self, "Chưa có chương", "Hãy lấy link chương trước.")
            return
        worker = CrawlerWorker(
            "download",
            self.url_edit.text().strip(),
            chapters=list(self.chapters),
            delay=self.delay_spin.value(),
            output_root=self.output_edit.text().strip(),
            profile_dir=self.profile_edit.text().strip(),
        )
        self.progress.setValue(0)
        self.append_log(f"Bắt đầu tải {len(self.chapters)} chương.")
        self.prepare_worker(worker)

    def set_running_ui(self, running):
        self.fetch_btn.setEnabled(not running)
        self.download_btn.setEnabled(not running)
        self.pause_btn.setEnabled(running)
        self.resume_btn.setEnabled(False)
        self.stop_btn.setEnabled(running)

    def pause_worker(self):
        if self.worker_busy():
            self.worker.request_pause()
            self.pause_btn.setEnabled(False)
            self.resume_btn.setEnabled(True)
            self.append_log("Đã yêu cầu tạm dừng.")

    def resume_worker(self):
        if self.worker_busy():
            self.worker.request_resume()
            self.pause_btn.setEnabled(True)
            self.resume_btn.setEnabled(False)
            self.append_log("Tiếp tục tác vụ.")

    def stop_worker(self):
        if self.worker_busy():
            self.worker.request_stop()
            self.status_label.setText("Đang dừng sau khi kết thúc thao tác hiện tại...")
            self.append_log("Đã yêu cầu dừng.")

    def update_progress(self, current, total, title):
        percent = int(current * 100 / total) if total else 0
        self.progress.setValue(percent)
        self.status_label.setText(f"{current}/{total} — {title}")

    def show_chapters(self, items):
        self.chapters = items
        self.chapter_tree.clear()
        for index, item in enumerate(items, 1):
            row = QTreeWidgetItem([str(index), item.get("title", ""), item.get("url", "")])
            self.chapter_tree.addTopLevelItem(row)
        self.append_log(f"Đã hiển thị {len(items)} chương.")
        self.status_label.setText(f"Lấy mục lục hoàn tất: {len(items)} chương.")

    def worker_error(self, detail):
        self.append_log(detail)
        QMessageBox.critical(self, "Có lỗi xảy ra", detail)

    def worker_finished(self, result):
        self.set_running_ui(False)
        if result == "fetch":
            self.status_label.setText(f"Đã lấy {len(self.chapters)} chương.")
        elif result == "stopped":
            self.status_label.setText("Đã dừng tác vụ. Các chương đã lưu vẫn được giữ.")
        else:
            self.status_label.setText(f"Hoàn tất tải JSON: {result}")
            QMessageBox.information(self, "Hoàn tất", f"Đã lưu dữ liệu tại:\n{result}")
        self.worker = None

    def export(self, fmt):
        if not self.chapters:
            QMessageBox.information(self, "Trống", "Chưa có dữ liệu chương để xuất.")
            return
        filters = {
            "txt": "Text files (*.txt)",
            "csv": "CSV files (*.csv)",
            "json": "JSON files (*.json)",
        }
        path, _ = QFileDialog.getSaveFileName(
            self, "Lưu danh sách chương",
            f"danh_sach_chuong.{fmt}", filters[fmt]
        )
        if not path:
            return
        with open(path, "w", encoding="utf-8-sig" if fmt == "csv" else "utf-8", newline="") as file:
            if fmt == "txt":
                for index, chapter in enumerate(self.chapters, 1):
                    file.write(f"{index}. {chapter['title']} | {chapter['url']}\n")
            elif fmt == "csv":
                writer = csv.writer(file)
                writer.writerow(["STT", "Tên chương", "URL"])
                for index, chapter in enumerate(self.chapters, 1):
                    writer.writerow([index, chapter["title"], chapter["url"]])
            else:
                json.dump(self.chapters, file, ensure_ascii=False, indent=2)
        QMessageBox.information(self, "Thành công", f"Đã lưu {len(self.chapters)} chương:\n{path}")

    def copy_urls(self):
        if not self.chapters:
            return
        QApplication.clipboard().setText("\n".join(c["url"] for c in self.chapters))
        self.status_label.setText(f"Đã copy {len(self.chapters)} URL.")
        self.append_log(f"Đã copy {len(self.chapters)} URL.")

    def open_log(self):
        if not self.log_path.exists():
            self.log_path.touch()
        try:
            os.startfile(str(self.log_path))
        except (AttributeError, OSError) as exc:
            QMessageBox.warning(self, "Không mở được log", str(exc))

    def closeEvent(self, event):
        if self.worker_busy():
            answer = QMessageBox.question(
                self, "Đang chạy",
                "Tác vụ vẫn đang chạy. Bạn muốn yêu cầu dừng và thoát?",
                QMessageBox.StandardButton.Yes | QMessageBox.StandardButton.No,
            )
            if answer == QMessageBox.StandardButton.Yes:
                self.worker.request_stop()
                self.worker.wait(5000)
                event.accept()
            else:
                event.ignore()
        else:
            event.accept()


if __name__ == "__main__":
    app = QApplication(sys.argv)
    app.setApplicationName(APP_NAME)
    window = Novel543Window()
    window.show()
    sys.exit(app.exec())
