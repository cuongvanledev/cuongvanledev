import os
import re
import sys
import json
import threading
import subprocess
from datetime import datetime
from urllib.parse import urljoin

from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright, TimeoutError as PlaywrightTimeoutError

from PyQt6.QtCore import QThread, pyqtSignal, Qt
from PyQt6.QtWidgets import (
    QApplication, QMainWindow, QWidget, QVBoxLayout, QHBoxLayout,
    QGridLayout, QLabel, QLineEdit, QPushButton, QTextEdit,
    QFileDialog, QSpinBox, QGroupBox, QMessageBox, QCheckBox,
    QProgressBar, QTableWidget, QTableWidgetItem, QHeaderView,
    QAbstractItemView, QSplitter
)

APP_TITLE = "TWKan / Novel Scraper Pro (V1.1)"
DEFAULT_OUTPUT_DIR = r"D:\Create_tools\repo\cuongvanledev\data"


def parse_chapter_list_html(html_text, base_url="https://twkan.com"):
    """
    Parse danh sách chương từ HTML theo template webtruyen.html (twkan.com).
    Trích xuất articleid (mangaId), storyTitle, baseUrl và danh sách chương.
    """
    soup = BeautifulSoup(html_text, "html.parser")

    article_id = None
    story_title = ""

    m_id = re.search(r"articleid\s*:\s*['\"]?(\d+)['\"]?", html_text)
    if m_id:
        article_id = m_id.group(1)

    m_name = re.search(r"articlename\s*:\s*['\"]([^'\"]+)['\"]", html_text)
    if m_name:
        story_title = m_name.group(1).strip()

    m_site = re.search(r"site\s*:\s*['\"](https?://[^'\"]+)['\"]", html_text)
    if m_site:
        base_url = m_site.group(1).strip()

    manga_id = f"truyen-{article_id}" if article_id else "truyen-twkan"

    chapters = []
    seen_nums = set()

    container = soup.select_one("#allchapter")
    items = container.select("li") if container else soup.select(".catalog li")

    for li in items:
        a = li.select_one("a[href]")
        if not a:
            continue
        href = (a.get("href") or "").strip()
        if not href or href == "#" or href.lower().startswith("javascript:"):
            continue
        title = a.get_text(" ", strip=True)
        if not title:
            continue

        num = None
        data_num = li.get("data-num")
        if data_num and str(data_num).isdigit():
            num = int(data_num)
        else:
            m_num = re.search(r"(?:第|chương|chapter)\s*(\d+)", title, re.IGNORECASE)
            if m_num:
                num = int(m_num.group(1))

        if num is None or num in seen_nums:
            continue

        seen_nums.add(num)
        full_url = urljoin(base_url, href)
        chapters.append({
            "chapterNumber": num,
            "title": title,
            "url": full_url,
            "chapterId": href.rstrip("/").split("/")[-1],
        })

    chapters.sort(key=lambda x: x["chapterNumber"])
    return {
        "articleId": article_id,
        "mangaId": manga_id,
        "storyTitle": story_title,
        "baseUrl": base_url,
        "chapters": chapters,
    }


def parse_chapter_page_html(html_text, fallback_number=None, fallback_title=""):
    """
    Parse nội dung chương từ HTML theo template chapter.html (twkan.com).
    Loại bỏ quảng cáo (.txtad, .txtcenter, script, ins...), chuẩn hóa khoảng trắng.
    """
    soup = BeautifulSoup(html_text, "html.parser")

    title = ""
    h1 = soup.select_one(".txtnav h1") or soup.select_one("h1")
    if h1:
        title = h1.get_text(" ", strip=True)
    if not title:
        title = fallback_title

    created_at = ""
    info_span = soup.select_one(".txtnav .txtinfo span")
    if info_span:
        raw_date = info_span.get_text(" ", strip=True)
        m_dt = re.search(r"(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}:\d{2})", raw_date)
        if m_dt:
            created_at = f"{m_dt.group(1)}T{m_dt.group(2)}"
        else:
            m_d = re.search(r"(\d{4}-\d{2}-\d{2})", raw_date)
            if m_d:
                created_at = f"{m_d.group(1)}T00:00:00"
    if not created_at:
        created_at = datetime.now().strftime("%Y-%m-%dT%H:%M:%S")

    content_div = soup.select_one("#txtcontent0") or soup.select_one(".txtnav")
    lines = []
    if content_div:
        for bad in content_div.select("script, style, ins, .txtad, .txtcenter, .txtinfo, h1"):
            bad.decompose()

        raw_html = str(content_div)
        parts = re.split(r"<br\s*/?>|</p\s*>", raw_html, flags=re.IGNORECASE)
        for part in parts:
            part_soup = BeautifulSoup(part, "html.parser")
            text = part_soup.get_text("", strip=False)
            text = text.replace("\u2003", " ").replace("\u3000", " ").replace("\xa0", " ")
            text = re.sub(r"\s+", " ", text).strip()
            if text:
                lines.append(text)

    if lines and fallback_number is not None and lines[0] == str(fallback_number):
        lines = lines[1:]

    return {
        "title": title,
        "createdAt": created_at,
        "content": lines,
    }


def open_folder_in_explorer(path):
    """Mở thư mục trong file manager của hệ điều hành."""
    if not path or not os.path.exists(path):
        return False
    try:
        if sys.platform.startswith("win"):
            os.startfile(path)
        elif sys.platform == "darwin":
            subprocess.Popen(["open", path])
        else:
            subprocess.Popen(["xdg-open", path])
        return True
    except Exception:
        return False


class ScraperWorker(QThread):
    log_signal = pyqtSignal(str, str)                  # (level, message)
    progress_signal = pyqtSignal(int, int, int, int)    # (done, total, ok, failed)
    failed_file_signal = pyqtSignal(str)                # failed_chapters.log path
    finished_signal = pyqtSignal(str)                   # summary

    def __init__(
        self,
        chapters,
        manga_id,
        output_dir,
        folder_size=20,
        delay=2,
        skip_existing=True,
        headless=False,
        max_retries=3,
    ):
        super().__init__()
        self.chapters = chapters
        self.manga_id = manga_id
        self.output_dir = output_dir
        self.folder_size = folder_size
        self.delay = delay
        self.skip_existing = skip_existing
        self.headless = headless
        self.max_retries = max_retries

        self.stop_event = threading.Event()
        self.failed_log_path = os.path.join(self.output_dir, "failed_chapters.log")

    def log(self, message, level="INFO"):
        self.log_signal.emit(level, message)

    def stop(self):
        self.stop_event.set()

    def get_group_folder(self, chapter_number):
        """Nhóm các chương gần nhất (mặc định 20) vào 1 folder."""
        group_index = (chapter_number - 1) // self.folder_size
        start = group_index * self.folder_size + 1
        end = start + self.folder_size - 1
        folder_name = f"chapters_{start:05d}_{end:05d}"
        folder_path = os.path.join(self.output_dir, folder_name)
        os.makedirs(folder_path, exist_ok=True)
        return folder_path

    def save_json_atomic(self, filepath, data):
        temp_path = filepath + ".tmp"
        with open(temp_path, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        os.replace(temp_path, filepath)

    def record_failed(self, chap_num, url, reason):
        os.makedirs(self.output_dir, exist_ok=True)
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        line = f"[{timestamp}] chap-{chap_num} | {url} | Lỗi: {reason}\n"
        with open(self.failed_log_path, "a", encoding="utf-8") as f:
            f.write(line)
        self.failed_file_signal.emit(self.failed_log_path)

    def run(self):
        os.makedirs(self.output_dir, exist_ok=True)
        profile_dir = os.path.join(self.output_dir, ".browser_profile")
        os.makedirs(profile_dir, exist_ok=True)

        total = len(self.chapters)
        done = 0
        ok = 0
        failed = 0

        nums = [c["chapterNumber"] for c in self.chapters]
        next_map = {}
        prev_map = {}
        for i, n in enumerate(nums):
            prev_map[n] = nums[i - 1] if i > 0 else None
            next_map[n] = nums[i + 1] if i < len(nums) - 1 else None

        self.log(f"Bắt đầu tải {total} chương -> {self.output_dir}", "INFO")
        self.log(
            f"Nhóm {self.folder_size} chương/folder | Retry tối đa: {self.max_retries} lần",
            "INFO",
        )

        context = None
        try:
            with sync_playwright() as p:
                self.log("Đang khởi động Chromium...", "INFO")
                context = p.chromium.launch_persistent_context(
                    user_data_dir=profile_dir,
                    headless=self.headless,
                    viewport={"width": 1366, "height": 900},
                    args=["--disable-blink-features=AutomationControlled"],
                )
                page = context.pages[0] if context.pages else context.new_page()

                for chap in self.chapters:
                    if self.stop_event.is_set():
                        self.log("Đã nhận lệnh dừng từ người dùng.", "WARN")
                        break

                    chap_num = chap["chapterNumber"]
                    url = chap["url"]
                    folder_path = self.get_group_folder(chap_num)
                    filepath = os.path.join(folder_path, f"chap-{chap_num}.json")

                    if (
                        self.skip_existing
                        and os.path.exists(filepath)
                        and os.path.getsize(filepath) > 50
                    ):
                        done += 1
                        ok += 1
                        self.log(f"Bỏ qua chap-{chap_num}.json (đã tồn tại).", "SKIP")
                        self.progress_signal.emit(done, total, ok, failed)
                        continue

                    success = False
                    last_error = ""

                    for attempt in range(1, self.max_retries + 1):
                        if self.stop_event.is_set():
                            break
                        try:
                            self.log(
                                f"[Chap {chap_num}] Đang tải (lần {attempt}/{self.max_retries}): {url}",
                                "INFO",
                            )
                            page.goto(url, wait_until="domcontentloaded", timeout=45000)
                            page.wait_for_selector("#txtcontent0", timeout=20000)
                            html = page.content()

                            parsed = parse_chapter_page_html(
                                html,
                                fallback_number=chap_num,
                                fallback_title=chap["title"],
                            )
                            if not parsed["content"]:
                                raise RuntimeError(
                                    "Nội dung #txtcontent0 rỗng (có thể gặp Cloudflare/anti-bot)."
                                )

                            payload = {
                                "id": f"chap-{chap_num}",
                                "mangaId": self.manga_id,
                                "chapterNumber": chap_num,
                                "title": parsed["title"],
                                "createdAt": parsed["createdAt"],
                                "nextChapter": next_map.get(chap_num),
                                "prevChapter": prev_map.get(chap_num),
                                "content": parsed["content"],
                            }

                            self.save_json_atomic(filepath, payload)
                            self.log(
                                f"[Chap {chap_num}] Đã lưu ({len(parsed['content'])} dòng) -> "
                                f"{os.path.basename(folder_path)}",
                                "OK",
                            )
                            success = True
                            break

                        except PlaywrightTimeoutError as e:
                            last_error = f"Timeout: {e}"
                            self.log(f"[Chap {chap_num}] Lần {attempt} timeout, thử lại...", "WARN")
                        except Exception as e:
                            last_error = str(e)
                            self.log(f"[Chap {chap_num}] Lần {attempt} lỗi: {last_error}", "WARN")

                        if attempt < self.max_retries and not self.stop_event.is_set():
                            self.stop_event.wait(2)

                    done += 1
                    if success:
                        ok += 1
                    elif not self.stop_event.is_set():
                        failed += 1
                        self.record_failed(chap_num, url, last_error)
                        self.log(
                            f"[Chap {chap_num}] THẤT BẠI sau {self.max_retries} lần -> "
                            f"đã ghi failed_chapters.log",
                            "ERROR",
                        )

                    self.progress_signal.emit(done, total, ok, failed)

                    if not self.stop_event.is_set() and self.delay > 0:
                        self.stop_event.wait(self.delay)

        except Exception as fatal:
            self.log(f"LỖI HỆ THỐNG: {fatal}", "ERROR")
        finally:
            if context:
                try:
                    context.close()
                except Exception:
                    pass

        status = "Đã dừng" if self.stop_event.is_set() else "Hoàn tất"
        summary = f"{status}: {ok} thành công, {failed} lỗi ({done}/{total} chương)."
        self.finished_signal.emit(summary)


class MainWindow(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle(APP_TITLE)
        self.resize(1120, 800)

        self.chapters = []
        self.worker = None
        self.last_failed_log_path = ""
        self._close_after_worker = False

        self._init_ui()
        self._apply_theme()

    def _init_ui(self):
        central = QWidget()
        self.setCentralWidget(central)
        main_layout = QVBoxLayout(central)
        main_layout.setSpacing(10)
        main_layout.setContentsMargins(14, 14, 14, 14)

        top_group = QGroupBox("1. NGUỒN DANH SÁCH CHƯƠNG & CẤU HÌNH")
        grid = QGridLayout(top_group)
        grid.setSpacing(8)

        self.html_path_input = QLineEdit()
        self.html_path_input.setPlaceholderText(
            "Chọn file HTML danh sách chương (template webtruyen.html)..."
        )
        btn_import = QPushButton("Import HTML")
        btn_import.clicked.connect(self.import_html_file)

        fallback_out = (
            DEFAULT_OUTPUT_DIR
            if os.path.exists(os.path.dirname(DEFAULT_OUTPUT_DIR))
            else os.path.join(os.getcwd(), "data")
        )
        self.output_input = QLineEdit(fallback_out)
        btn_browse_out = QPushButton("Chọn Folder")
        btn_browse_out.clicked.connect(self.browse_output_folder)

        self.manga_id_input = QLineEdit("truyen-twkan")
        self.base_url_input = QLineEdit("https://twkan.com")

        self.folder_size_spin = QSpinBox()
        self.folder_size_spin.setRange(1, 500)
        self.folder_size_spin.setValue(20)
        self.folder_size_spin.setSuffix(" chap/folder")

        self.delay_spin = QSpinBox()
        self.delay_spin.setRange(0, 60)
        self.delay_spin.setValue(2)
        self.delay_spin.setSuffix(" giây")

        self.start_spin = QSpinBox()
        self.start_spin.setRange(1, 999999)
        self.start_spin.setValue(1)

        self.end_spin = QSpinBox()
        self.end_spin.setRange(0, 999999)
        self.end_spin.setValue(0)
        self.end_spin.setSpecialValueText("Tất cả")

        self.skip_cb = QCheckBox("Bỏ qua file đã tồn tại")
        self.skip_cb.setChecked(True)
        self.headless_cb = QCheckBox("Ẩn trình duyệt")
        self.headless_cb.setChecked(False)

        grid.addWidget(QLabel("File HTML:"), 0, 0)
        grid.addWidget(self.html_path_input, 0, 1, 1, 3)
        grid.addWidget(btn_import, 0, 4)

        grid.addWidget(QLabel("Folder lưu:"), 1, 0)
        grid.addWidget(self.output_input, 1, 1, 1, 3)
        grid.addWidget(btn_browse_out, 1, 4)

        grid.addWidget(QLabel("mangaId:"), 2, 0)
        grid.addWidget(self.manga_id_input, 2, 1)
        grid.addWidget(QLabel("Nhóm:"), 2, 2)
        grid.addWidget(self.folder_size_spin, 2, 3)
        grid.addWidget(self.delay_spin, 2, 4)

        grid.addWidget(QLabel("Từ chap:"), 3, 0)
        grid.addWidget(self.start_spin, 3, 1)
        grid.addWidget(QLabel("Đến chap:"), 3, 2)
        grid.addWidget(self.end_spin, 3, 3)

        cb_row = QHBoxLayout()
        cb_row.addWidget(self.skip_cb)
        cb_row.addWidget(self.headless_cb)
        grid.addLayout(cb_row, 3, 4)

        main_layout.addWidget(top_group)

        btn_row = QHBoxLayout()
        self.btn_download = QPushButton("DOWNLOAD CHAP")
        self.btn_download.setObjectName("primaryBtn")
        self.btn_download.setEnabled(False)
        self.btn_download.clicked.connect(self.start_download)

        self.btn_stop = QPushButton("DỪNG")
        self.btn_stop.setObjectName("dangerBtn")
        self.btn_stop.setEnabled(False)
        self.btn_stop.clicked.connect(self.stop_download)

        self.btn_open_failed = QPushButton("MỞ FOLDER FAILED")
        self.btn_open_failed.setObjectName("warnBtn")
        self.btn_open_failed.clicked.connect(self.open_failed_folder)

        self.btn_open_output = QPushButton("MỞ FOLDER LƯU")
        self.btn_open_output.clicked.connect(
            lambda: open_folder_in_explorer(self.output_input.text().strip())
        )

        btn_row.addWidget(self.btn_download, 2)
        btn_row.addWidget(self.btn_stop, 1)
        btn_row.addWidget(self.btn_open_failed, 1)
        btn_row.addWidget(self.btn_open_output, 1)
        main_layout.addLayout(btn_row)

        prog_box = QHBoxLayout()
        self.progress_bar = QProgressBar()
        self.progress_bar.setValue(0)
        self.progress_bar.setFormat("%v/%m (%p%)")
        self.stats_label = QLabel("Chờ import HTML...")
        self.stats_label.setMinimumWidth(240)
        prog_box.addWidget(self.progress_bar, 1)
        prog_box.addWidget(self.stats_label)
        main_layout.addLayout(prog_box)

        splitter = QSplitter(Qt.Orientation.Vertical)

        table_group = QGroupBox("2. DANH SÁCH CHƯƠNG ĐÃ IMPORT")
        table_layout = QVBoxLayout(table_group)
        self.table = QTableWidget(0, 3)
        self.table.setHorizontalHeaderLabels(["Chap #", "Tiêu đề", "URL"])
        self.table.horizontalHeader().setSectionResizeMode(0, QHeaderView.ResizeMode.ResizeToContents)
        self.table.horizontalHeader().setSectionResizeMode(1, QHeaderView.ResizeMode.Stretch)
        self.table.horizontalHeader().setSectionResizeMode(2, QHeaderView.ResizeMode.Stretch)
        self.table.setEditTriggers(QAbstractItemView.EditTrigger.NoEditTriggers)
        self.table.setSelectionBehavior(QAbstractItemView.SelectionBehavior.SelectRows)
        table_layout.addWidget(self.table)
        splitter.addWidget(table_group)

        log_group = QGroupBox("3. WINDOW LOG (DEBUG & TIẾN TRÌNH)")
        log_layout = QVBoxLayout(log_group)
        self.log_text = QTextEdit()
        self.log_text.setReadOnly(True)
        self.log_text.document().setMaximumBlockCount(1500)
        log_layout.addWidget(self.log_text)
        splitter.addWidget(log_group)

        splitter.setSizes([290, 290])
        main_layout.addWidget(splitter, 1)

        self.statusBar().showMessage("Sẵn sàng")

    def _apply_theme(self):
        self.setStyleSheet("""
            QMainWindow, QWidget {
                background-color: #1e2228;
                color: #e6edf3;
                font-family: 'Segoe UI', Arial, sans-serif;
                font-size: 9.5pt;
            }
            QGroupBox {
                border: 1px solid #30363d;
                border-radius: 6px;
                margin-top: 10px;
                padding: 10px;
                font-weight: bold;
                color: #58a6ff;
            }
            QGroupBox::title {
                subcontrol-origin: margin;
                left: 10px;
                padding: 0 6px;
            }
            QLineEdit, QSpinBox, QTextEdit, QTableWidget {
                background-color: #0d1117;
                border: 1px solid #30363d;
                border-radius: 4px;
                padding: 5px 8px;
                color: #e6edf3;
            }
            QHeaderView::section {
                background-color: #21262d;
                color: #c9d1d9;
                padding: 5px;
                border: 1px solid #30363d;
                font-weight: bold;
            }
            QPushButton {
                background-color: #21262d;
                border: 1px solid #363b42;
                border-radius: 5px;
                padding: 8px 12px;
                font-weight: bold;
                color: #e6edf3;
            }
            QPushButton:hover {
                background-color: #30363d;
            }
            QPushButton:disabled {
                background-color: #161b22;
                color: #6e7681;
            }
            QPushButton#primaryBtn {
                background-color: #238636;
                border-color: #2ea043;
            }
            QPushButton#primaryBtn:hover {
                background-color: #2ea043;
            }
            QPushButton#dangerBtn {
                background-color: #da3633;
                border-color: #f85149;
            }
            QPushButton#warnBtn {
                background-color: #9e6a03;
                border-color: #d29922;
            }
            QProgressBar {
                border: 1px solid #30363d;
                border-radius: 5px;
                background-color: #0d1117;
                text-align: center;
                height: 22px;
                color: #ffffff;
                font-weight: bold;
            }
            QProgressBar::chunk {
                background-color: #2ea043;
                border-radius: 4px;
            }
        """)

    def append_log(self, level, message):
        colors = {
            "INFO": "#c9d1d9",
            "OK": "#3fb950",
            "WARN": "#d29922",
            "ERROR": "#f85149",
            "SKIP": "#8b949e",
        }
        color = colors.get(level, "#c9d1d9")
        ts = datetime.now().strftime("%H:%M:%S")
        self.log_text.append(
            f"<span style='color:#6e7681'>[{ts}]</span> "
            f"<span style='color:{color}'><b>[{level}]</b> {message}</span>"
        )

    def browse_output_folder(self):
        folder = QFileDialog.getExistingDirectory(self, "Chọn folder lưu truyện")
        if folder:
            self.output_input.setText(folder)

    def import_html_file(self):
        path, _ = QFileDialog.getOpenFileName(
            self,
            "Chọn file HTML danh sách chương",
            "",
            "HTML Files (*.html *.htm);;All Files (*.*)",
        )
        if not path:
            return

        self.html_path_input.setText(path)
        try:
            with open(path, "r", encoding="utf-8", errors="ignore") as f:
                html_text = f.read()

            result = parse_chapter_list_html(html_text, self.base_url_input.text().strip())
            self.chapters = result["chapters"]
            self.manga_id_input.setText(result["mangaId"])
            self.base_url_input.setText(result["baseUrl"])

            self.table.setRowCount(len(self.chapters))
            for row, chap in enumerate(self.chapters):
                self.table.setItem(row, 0, QTableWidgetItem(str(chap["chapterNumber"])))
                self.table.setItem(row, 1, QTableWidgetItem(chap["title"]))
                self.table.setItem(row, 2, QTableWidgetItem(chap["url"]))

            self.progress_bar.setMaximum(max(1, len(self.chapters)))
            self.progress_bar.setValue(0)
            self.stats_label.setText(f"Đã load: {len(self.chapters)} chương")
            self.btn_download.setEnabled(len(self.chapters) > 0)

            self.append_log(
                "OK",
                f"Import '{result['storyTitle'] or os.path.basename(path)}' "
                f"| mangaId: {result['mangaId']} | Tổng: {len(self.chapters)} chương.",
            )
        except Exception as e:
            self.append_log("ERROR", f"Lỗi import HTML: {e}")
            QMessageBox.critical(self, "Lỗi Import HTML", str(e))

    def start_download(self):
        if not self.chapters:
            QMessageBox.warning(self, "Chưa có dữ liệu", "Hãy Import HTML danh sách chương trước.")
            return

        out_dir = self.output_input.text().strip()
        if not out_dir:
            QMessageBox.warning(self, "Thiếu folder lưu", "Vui lòng chọn folder lưu.")
            return

        start_c = self.start_spin.value()
        end_c = self.end_spin.value()
        selected = [
            c
            for c in self.chapters
            if c["chapterNumber"] >= start_c and (end_c == 0 or c["chapterNumber"] <= end_c)
        ]

        if not selected:
            QMessageBox.warning(self, "Không có chương", "Khoảng chương đã chọn không có dữ liệu.")
            return

        self.progress_bar.setMaximum(len(selected))
        self.progress_bar.setValue(0)
        self.btn_download.setEnabled(False)
        self.btn_stop.setEnabled(True)

        self.worker = ScraperWorker(
            chapters=selected,
            manga_id=self.manga_id_input.text().strip() or "truyen-twkan",
            output_dir=out_dir,
            folder_size=self.folder_size_spin.value(),
            delay=self.delay_spin.value(),
            skip_existing=self.skip_cb.isChecked(),
            headless=self.headless_cb.isChecked(),
            max_retries=3,
        )
        self.worker.log_signal.connect(self.append_log)
        self.worker.progress_signal.connect(self.on_progress)
        self.worker.failed_file_signal.connect(self.on_failed_file)
        self.worker.finished_signal.connect(self.on_finished)
        self.worker.finished.connect(self.on_worker_thread_finished)
        self.worker.start()

    def stop_download(self):
        if self.worker:
            self.worker.stop()
            self.btn_stop.setEnabled(False)

    def on_progress(self, done, total, ok, failed):
        self.progress_bar.setMaximum(max(1, total))
        self.progress_bar.setValue(done)
        self.stats_label.setText(f"OK: {ok} | Lỗi: {failed} | ({done}/{total})")
        self.statusBar().showMessage(f"Đang xử lý: {done}/{total} | OK: {ok} | Lỗi: {failed}")

    def on_failed_file(self, log_path):
        self.last_failed_log_path = log_path

    def on_finished(self, summary):
        self.append_log("INFO", summary)
        self.statusBar().showMessage(summary)
        self.btn_download.setEnabled(True)
        self.btn_stop.setEnabled(False)

    def on_worker_thread_finished(self):
        if self._close_after_worker:
            self._close_after_worker = False
            self.close()

    def open_failed_folder(self):
        out_dir = self.output_input.text().strip()
        target_dir = (
            os.path.dirname(self.last_failed_log_path)
            if self.last_failed_log_path
            else out_dir
        )
        if not os.path.exists(target_dir):
            QMessageBox.information(self, "Thông báo", "Chưa có folder log lỗi.")
            return
        open_folder_in_explorer(target_dir)

    def closeEvent(self, event):
        if self.worker and self.worker.isRunning():
            self.worker.stop()
            self._close_after_worker = True
            self.append_log("WARN", "Đang dừng worker trước khi đóng ứng dụng...")
            event.ignore()
            return
        event.accept()


if __name__ == "__main__":
    app = QApplication(sys.argv)
    win = MainWindow()
    win.show()
    sys.exit(app.exec())