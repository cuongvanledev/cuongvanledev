# -*- coding: utf-8 -*-
"""
Monica AI Rewrite — Dynamic Tabs (Turbo Edition)
=================================================
Bản tăng tốc:
  • AUTO-SINH device_id MỚI cho mỗi request → không còn dính hạn mức,
    không phải retry/xoay device như trước.
  • Session keep-alive (thread-local) — tái dùng TCP/TLS qua các request
  • Chạy SONG SONG các nhóm trong mỗi file (ThreadPoolExecutor)
  • Bỏ/giảm delay cứng giữa các file (cấu hình được)
  • Tăng kích thước batch (ít request hơn)
  • Resume: bỏ qua file đã xử lý
  • Ánh xạ idx 1-1 không lặp dòng khi số lượng mục trả về khác số mục gửi đi

Yêu cầu: Python 3.8+ ;  python -m pip install requests
Chạy:    python monica_Turbo.py
"""

import copy
import json
import os
import queue
import re
import secrets
import threading
import time
import uuid
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
import tkinter as tk
from tkinter import ttk, filedialog, messagebox

try:
    import requests
    from requests.adapters import HTTPAdapter
except ImportError:
    requests = None
    HTTPAdapter = None


# ============================ CẤU HÌNH ============================
DEFAULT_URL = "https://api.monica.im/api/seotool/ai_rewrite"
REWRITE_STYLE_PROMPT = "Trình bày lại văn phong của truyện tiên hiệp:"

# device_id chỉ còn là placeholder trong template; thực tế sẽ được
# sinh mới ngẫu nhiên cho TỪNG request trong call_api().
DEFAULT_PAYLOAD = {
    "task_uid": "rewriter:" + str(uuid.uuid4()),
    "data": {
        "content": "",
        "mode": "standard",
        "use_model": "gpt-4o-mini",
        "intensity": "high",
        "language": "Vietnamese",
        "device_id": "",
    },
    "language": "Vietnamese",
    "locale": "vi",
    "task_type": "seotool:ai_rewrite",
}

DEFAULT_HEADERS = {
    "Content-Type": "application/json",
    "Accept": "text/event-stream",
    "Origin": "https://monica.im",
    "Referer": "https://monica.im/",
}

SENSITIVE_HEADERS = ("authorization", "cookie", "set-cookie", "x-api-key")
RETRYABLE_HTTP = (408, 425, 429)
MAX_WORKERS_CAP = 8
MAX_RETRIES = 3
TIMEOUT = 180

AVAILABLE_MODELS = (
    # Nhanh / rẻ (khuyên dùng để tăng tốc)
    "gemini-2.5-flash",
    "gemini-2.0-flash-001",
    "claude-3-5-haiku-latest",
    "gpt-4o-mini",
    # Cân bằng
    "claude-sonnet-4-6",
    "claude-4-sonnet",
    "gemini-2.5-pro",
    "gpt-4o",
    # Mạnh / chậm
    "claude-opus-4-6",
    "claude-opus-4-20250514",
    "claude-3-7-sonnet-latest",
    "gpt-5",
    "gpt-4.1",
    "o3",
    "x-ai/grok-3-beta",
    "llama-3.3-70b-instruct",
    "meta-llama/llama-3.1-405b-instruct",
)

DEFAULT_SOURCE_DIR = r"D:\Create_tools\truyen-covert-json\moi-ngay-vien-man-mot-mon\thieu-chu"
DEFAULT_OUTPUT_DIR = r"D:\Create_tools\repo\cuongvanledev\data\moi-ngay-vien-man-mot-mon"


# ============================ NGOẠI LỆ ============================
class QuotaExceededError(RuntimeError):
    pass


class WorkerCancelled(RuntimeError):
    pass


# ==================== HỦY TÁC VỤ (ĐA RESPONSE) ====================
class CancellationToken:
    """Hỗ trợ hủy nhiều request song song cùng lúc."""

    def __init__(self):
        self.event = threading.Event()
        self._lock = threading.Lock()
        self._responses = set()

    def cancel(self):
        self.event.set()
        with self._lock:
            responses = list(self._responses)
        for response in responses:
            try:
                response.close()
            except Exception:
                pass

    def check(self):
        if self.event.is_set():
            raise WorkerCancelled("Đã dừng theo yêu cầu.")

    def wait(self, seconds):
        if self.event.wait(seconds):
            raise WorkerCancelled("Đã dừng theo yêu cầu.")

    def register(self, response):
        with self._lock:
            should_close = self.event.is_set()
            if not should_close:
                self._responses.add(response)
        if should_close:
            response.close()
            self.check()

    def unregister(self, response):
        with self._lock:
            self._responses.discard(response)


# ==================== SESSION KEEP-ALIVE ====================
_thread_state = threading.local()


def get_session():
    """Mỗi thread giữ 1 Session riêng → tái dùng kết nối TCP/TLS."""
    if requests is None:
        raise RuntimeError(
            "Chưa cài requests. Mở CMD và chạy: python -m pip install requests"
        )
    session = getattr(_thread_state, "session", None)
    if session is None:
        session = requests.Session()
        adapter = HTTPAdapter(pool_connections=8, pool_maxsize=8, max_retries=0)
        session.mount("https://", adapter)
        session.mount("http://", adapter)
        _thread_state.session = session
    return session


# ==================== PAYLOAD / PARSE HELPERS ====================
def make_content_payload(text):
    parts = [REWRITE_STYLE_PROMPT, *str(text).splitlines()]
    return ",\n".join(json.dumps(part, ensure_ascii=False) for part in parts)


def make_items_payload(items):
    parts = [REWRITE_STYLE_PROMPT, *(str(item) for item in items)]
    return ",\n".join(json.dumps(part, ensure_ascii=False) for part in parts)


def remove_rewrite_style_prompt(text):
    return "".join(
        line
        for line in text.splitlines(keepends=True)
        if line.strip() != REWRITE_STYLE_PROMPT
    )


def strip_style_prompt_items(items):
    """Lọc prompt ở tầng dữ liệu (an toàn cả khi API trả JSON 1 dòng)."""
    return [
        item for item in items
        if item.strip() and item.strip() != REWRITE_STYLE_PROMPT
    ]


def parse_rewritten_items(result):
    text = str(result or "").replace("\r\n", "\n").replace("\r", "\n").strip()
    if not text:
        return []

    def clean_and_format(content):
        content = re.sub(r"\*\*(.*?)\*\*", r"【\1】", content)
        content = content.replace("**", "")
        return content

    try:
        value = json.loads(text)
        if isinstance(value, list) and all(isinstance(item, str) for item in value):
            return [clean_and_format(item.strip()) for item in value if item.strip()]
    except (json.JSONDecodeError, TypeError):
        pass

    parts = [part.strip() for part in re.split(r"\n[ \t]*\n+", text) if part.strip()]
    return [clean_and_format(part) for part in parts]


def format_dialogue_paragraph(content):
    match = re.match(r"^(\s*)[—–-]\s*(.+?)(\s*)$", content)
    if not match:
        return content
    prefix, dialogue, suffix = match.groups()
    if dialogue.startswith("“") and dialogue.endswith("”"):
        return prefix + dialogue + suffix
    return prefix + "“" + dialogue + "”" + suffix


def split_long_text(text, limit):
    remaining, chunks = str(text), []
    while len(remaining) > limit:
        cut = remaining.rfind(" ", 0, limit + 1)
        if cut < int(limit * 0.55):
            cut = limit
        else:
            cut += 1
        chunks.append(remaining[:cut])
        remaining = remaining[cut:]
    if remaining or not chunks:
        chunks.append(remaining)
    return chunks


# ==================== SSE / API ====================
def api_error_from_event(event):
    if not isinstance(event, dict):
        return None
    err = event.get("error")
    if err:
        if isinstance(err, dict):
            code = err.get("code")
            msg = str(err.get("msg", err.get("message", err)))
        else:
            code, msg = None, str(err)
        if code == 10002 or "quota exceeded" in msg.lower():
            return QuotaExceededError("API hết hạn mức (code {}): {}".format(code, msg))
        return RuntimeError("API báo lỗi: " + msg)
    code = event.get("code")
    msg = str(event.get("msg", event.get("message", "")))
    if code == 10002 or "quota exceeded" in msg.lower():
        return QuotaExceededError("API hết hạn mức (code {}): {}".format(code, msg))
    if code not in (None, 0, 200, "0", "200") and msg:
        return RuntimeError("API báo lỗi code {}: {}".format(code, msg))
    return None


def parse_sse_response(response, cancellation=None, raw_lines=None):
    collected, raw_events = [], []
    for raw_line in response.iter_lines(decode_unicode=True, chunk_size=1024):
        if raw_lines is not None:
            raw_lines.append(raw_line or "")
        if cancellation:
            cancellation.check()
        if not raw_line:
            continue
        line = raw_line.strip()
        if not line or line.startswith(("#", ":", "event:", "id:")):
            continue
        data = line[5:].strip() if line.startswith("data:") else line
        if data in ("[DONE]", "[done]"):
            break
        try:
            event = json.loads(data)
        except json.JSONDecodeError:
            raw_events.append(data[:500])
            continue
        raw_events.append(data[:500])
        error = api_error_from_event(event)
        if error:
            raise error
        if isinstance(event, dict):
            piece = event.get("text")
            if piece is not None:
                collected.append(str(piece))
            if event.get("finished") is True:
                break
    return "".join(collected), raw_events


def call_api(
    url,
    headers,
    template,
    content,
    timeout=TIMEOUT,
    cancellation=None,
    events=None,
    label="API",
    attempt=1,
    diagnostics=None,
):
    if requests is None:
        raise RuntimeError(
            "Chưa cài requests. Mở CMD và chạy: python -m pip install requests"
        )
    if cancellation:
        cancellation.check()

    payload = copy.deepcopy(template)
    payload.setdefault("data", {})["content"] = content
    payload["task_uid"] = "rewriter:" + str(uuid.uuid4())

    # >>> AUTO-SINH device_id MỚI CHO MỖI REQUEST <<<
    device_id = secrets.token_hex(16)
    payload["device_id"] = device_id
    payload["data"]["device_id"] = device_id

    safe_headers = {
        key: ("<đã ẩn>" if key.lower() in SENSITIVE_HEADERS else value)
        for key, value in headers.items()
    }
    request_debug = json.dumps(
        {"method": "POST", "url": url, "headers": safe_headers, "json": payload},
        ensure_ascii=False,
        indent=2,
    )

    def publish_diagnostics(response_debug):
        diagnostic = {
            "label": "{} (lần {})".format(label, attempt),
            "request": request_debug,
            "response": response_debug,
        }
        if diagnostics is not None:
            diagnostics.append(diagnostic)
        if events:
            events.put(("diagnostic", diagnostic))

    start = time.time()
    session = get_session()
    try:
        response = session.post(
            url,
            headers=headers,
            json=payload,
            stream=True,
            timeout=(20, timeout),
        )
    except requests.RequestException as exc:
        publish_diagnostics(
            "Không nhận được HTTP response.\n{}: {}".format(type(exc).__name__, exc)
        )
        raise

    try:
        if cancellation:
            cancellation.register(response)
        status = response.status_code
        content_type = response.headers.get("Content-Type", "")
        if not response.ok:
            body = response.text
            publish_diagnostics(json.dumps(
                {
                    "status_code": status,
                    "headers": {
                        key: ("<đã ẩn>" if key.lower() in SENSITIVE_HEADERS else value)
                        for key, value in response.headers.items()
                    },
                    "body": body,
                },
                ensure_ascii=False,
                indent=2,
            ))
            if "quota exceeded" in body.lower() or '"code":10002' in body.replace(" ", ""):
                raise QuotaExceededError("API hết hạn mức (HTTP {}): {}".format(status, body))
            raise RuntimeError(
                "HTTP {}\nContent-Type: {}\n{}".format(status, content_type, body[:2500])
            )
        raw_lines = []
        try:
            result, raw = parse_sse_response(response, cancellation, raw_lines)
        finally:
            publish_diagnostics(json.dumps(
                {
                    "status_code": status,
                    "headers": {
                        key: ("<đã ẩn>" if key.lower() in SENSITIVE_HEADERS else value)
                        for key, value in response.headers.items()
                    },
                    "body": "\n".join(raw_lines),
                },
                ensure_ascii=False,
                indent=2,
            ))
        result = remove_rewrite_style_prompt(result)
        if not result.strip():
            raise RuntimeError(
                "API trả HTTP thành công nhưng không có trường text hữu ích.\n"
                "Content-Type: {}\nPhản hồi mẫu: {}".format(content_type, raw[:5])
            )
    except Exception:
        if cancellation and cancellation.event.is_set():
            cancellation.check()
        raise
    finally:
        if cancellation:
            cancellation.unregister(response)
        response.close()

    return result, status, time.time() - start, content_type


def write_debug_files(debug_dir, source_path, diagnostics):
    debug_dir.mkdir(parents=True, exist_ok=True)
    request_records, response_records = [], []
    for item in diagnostics:
        try:
            request_data = json.loads(item["request"])
        except json.JSONDecodeError:
            request_data = item["request"]
        try:
            response_data = json.loads(item["response"])
        except json.JSONDecodeError:
            response_data = item["response"]
        request_records.append({"label": item["label"], "request": request_data})
        response_records.append({"label": item["label"], "response": response_data})

    outputs = (
        (debug_dir / "{}_request.json".format(source_path.stem), request_records),
        (debug_dir / "{}_response.json".format(source_path.stem), response_records),
    )
    for target, records in outputs:
        temp_path = target.with_suffix(target.suffix + ".tmp")
        with temp_path.open("w", encoding="utf-8", newline="\n") as file:
            json.dump(records, file, ensure_ascii=False, indent=2)
            file.write("\n")
        os.replace(temp_path, target)


def call_api_with_retry(
    url,
    headers,
    template,
    content,
    events=None,
    label="API",
    max_retries=MAX_RETRIES,
    cancellation=None,
    diagnostics=None,
):
    """Retry cho lỗi MẠNG tạm thời."""
    last_error = None
    for attempt in range(1, max_retries + 1):
        if cancellation:
            cancellation.check()
        try:
            if events:
                events.put(("log", "    {}: lần thử {}/{}".format(label, attempt, max_retries)))
            result, status, elapsed, ctype = call_api(
                url, headers, template, content,
                cancellation=cancellation, events=events,
                label=label, attempt=attempt, diagnostics=diagnostics,
            )
            try:
                http_status = int(status)
            except (TypeError, ValueError):
                http_status = 200
            if http_status == 429 or http_status >= 500 or http_status in RETRYABLE_HTTP:
                raise RuntimeError("HTTP {}: lỗi tạm thời từ máy chủ.".format(http_status))
            if http_status >= 400:
                raise RuntimeError("HTTP {}: request không thành công.".format(http_status))
            if not result or not result.strip():
                raise RuntimeError("API trả về kết quả rỗng.")
            return result, status, elapsed, ctype
        except Exception as exc:
            if cancellation:
                cancellation.check()
            last_error = exc

            if not isinstance(exc, QuotaExceededError):
                match = re.search(r"HTTP\s+(\d{3})", str(exc), re.IGNORECASE)
                if match:
                    code = int(match.group(1))
                    retryable_http = code in RETRYABLE_HTTP or code >= 500
                    if 400 <= code < 500 and not retryable_http:
                        raise

            if events:
                events.put(("log", "    {}: lần {}/{} thất bại: {}".format(
                    label, attempt, max_retries, exc)))
            if attempt >= max_retries:
                if isinstance(exc, QuotaExceededError):
                    raise
                raise RuntimeError(
                    "{}: đã thử {} lần nhưng vẫn thất bại. Lỗi cuối: {}".format(
                        label, max_retries, exc)
                ) from exc

            wait_seconds = 2 ** attempt
            if events:
                events.put(("status", "{}: lỗi tạm thời, thử lại sau {} giây...".format(
                    label, wait_seconds)))
            if cancellation:
                cancellation.wait(wait_seconds)
            else:
                time.sleep(wait_seconds)
    raise RuntimeError("{}: gọi API thất bại: {}".format(label, last_error))


# ============================ APP ============================
class MonicaDynamicApp(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("Monica AI Rewrite — Turbo Edition")
        self.geometry("1280x920")
        self.minsize(1040, 720)
        self._setup_styles()
        self.headers = dict(DEFAULT_HEADERS)
        self._build_shared_settings()
        self._build_workspace_area()
        self.add_workspace()
        self.protocol("WM_DELETE_WINDOW", self.on_close)

    def _setup_styles(self):
        style = ttk.Style(self)
        try:
            style.theme_use("clam")
        except tk.TclError:
            pass
        style.configure(".", font=("Segoe UI", 10))
        style.configure("TButton", padding=(10, 6))
        style.configure(
            "Accent.TButton",
            font=("Segoe UI", 10, "bold"),
            foreground="white",
            background="#2563eb",
            padding=(14, 8),
        )
        style.map("Accent.TButton", background=[("active", "#1d4ed8"), ("disabled", "#94a3b8")])
        style.configure("TNotebook.Tab", padding=[16, 10], font=("Segoe UI", 10, "bold"))
        style.configure("TLabelframe", padding=8)
        style.configure("TLabelframe.Label", font=("Segoe UI", 10, "bold"))

    def _build_shared_settings(self):
        self.url_var = tk.StringVar(value=DEFAULT_URL)
        self.limit_var = tk.StringVar(value="1000")
        self.concurrency_var = tk.StringVar(value="4")
        self.file_delay_var = tk.StringVar(value="1")
        self.resume_var = tk.BooleanVar(value=True)
        self.model_var = tk.StringVar(value="gpt-4o-mini")
        self.mode_var = tk.StringVar(value="standard")

        box = ttk.LabelFrame(self, text="Cài đặt dùng chung", padding=10)
        box.pack(fill="x", padx=12, pady=(12, 5))

        # --- Hàng 1: Model / ký tự / chế độ ---
        row1 = ttk.Frame(box)
        row1.pack(fill="x")
        ttk.Label(row1, text="Model").pack(side="left")
        self.model_combo = ttk.Combobox(
            row1, textvariable=self.model_var, values=AVAILABLE_MODELS, width=26)
        self.model_combo.pack(side="left", padx=(6, 14))
        ttk.Label(row1, text="Ký tự/request").pack(side="left")
        ttk.Entry(row1, textvariable=self.limit_var, width=8).pack(side="left", padx=(6, 14))
        ttk.Label(row1, text="Chế độ").pack(side="left")
        ttk.Combobox(
            row1, textvariable=self.mode_var, values=("standard", "academic"),
            state="readonly", width=12).pack(side="left", padx=(6, 14))
        self.advanced_button = ttk.Button(
            row1, text="Cài đặt nâng cao +", command=self.toggle_advanced_settings)
        self.advanced_button.pack(side="right")

        # --- Hàng 2: hiệu năng ---
        row2 = ttk.Frame(box)
        row2.pack(fill="x", pady=(10, 0))
        ttk.Label(row2, text="Số luồng song song").pack(side="left")
        ttk.Spinbox(
            row2, from_=1, to=MAX_WORKERS_CAP, width=4,
            textvariable=self.concurrency_var).pack(side="left", padx=(6, 14))
        ttk.Label(row2, text="Chờ giữa file (giây)").pack(side="left")
        ttk.Spinbox(
            row2, from_=0, to=30, width=4,
            textvariable=self.file_delay_var).pack(side="left", padx=(6, 14))
        ttk.Checkbutton(
            row2, text="Bỏ qua file đã xử lý (resume)",
            variable=self.resume_var).pack(side="left")

        # --- Nâng cao: endpoint + headers ---
        self.advanced_settings = ttk.Frame(box)
        self.advanced_settings.pack(fill="x")
        self.advanced_settings.columnconfigure(1, weight=1)
        ttk.Separator(self.advanced_settings).grid(
            row=0, column=0, columnspan=3, sticky="ew", pady=(10, 8))
        ttk.Label(self.advanced_settings, text="Endpoint").grid(
            row=1, column=0, sticky="w", padx=(0, 8), pady=4)
        ttk.Entry(self.advanced_settings, textvariable=self.url_var).grid(
            row=1, column=1, sticky="ew", pady=4)
        ttk.Button(
            self.advanced_settings, text="Headers API...",
            command=self.edit_headers).grid(row=1, column=2, sticky="e", padx=(8, 0), pady=4)
        ttk.Label(
            self.advanced_settings,
            text="device_id được tự sinh mới cho từng request (không cần cấu hình). "
                 "Các cài đặt này dùng chung cho mọi tab.",
            foreground="#64748b",
        ).grid(row=2, column=0, columnspan=3, sticky="w", pady=(4, 0))
        self.advanced_settings.pack_forget()

    def toggle_advanced_settings(self):
        if self.advanced_settings.winfo_manager():
            self.advanced_settings.pack_forget()
            self.advanced_button.configure(text="Cài đặt nâng cao +")
        else:
            self.advanced_settings.pack(fill="x")
            self.advanced_button.configure(text="Ẩn cài đặt nâng cao −")

    def _build_workspace_area(self):
        output_row = ttk.Frame(self)
        output_row.pack(fill="x", padx=12, pady=(5, 3))
        output_row.columnconfigure(1, weight=1)
        ttk.Label(output_row, text="Lưu kết quả vào").grid(row=0, column=0, sticky="w", padx=(0, 8))
        self.output_var = tk.StringVar(value=DEFAULT_OUTPUT_DIR)
        ttk.Entry(output_row, textvariable=self.output_var).grid(row=0, column=1, sticky="ew")
        ttk.Button(
            output_row, text="Chọn thư mục...",
            command=self.choose_output).grid(row=0, column=2, padx=(8, 0))

        bar = ttk.Frame(self)
        bar.pack(fill="x", padx=12, pady=(3, 0))
        ttk.Button(bar, text="Thêm phiên", style="Accent.TButton",
                   command=self.add_workspace).pack(side="left")
        ttk.Button(bar, text="Nạp nhiều thư mục",
                   command=self.load_folders_into_tabs).pack(side="left", padx=(8, 0))
        ttk.Button(bar, text="Chạy tất cả phiên", style="Accent.TButton",
                   command=self.run_all_tabs).pack(side="left", padx=(8, 0))
        ttk.Button(bar, text="Đóng phiên",
                   command=self.close_current_workspace).pack(side="left", padx=(8, 0))

        self.notebook = ttk.Notebook(self)
        self.notebook.pack(fill="both", expand=True, padx=12, pady=(7, 10))
        self.workspaces = []
        self.tab_counter = 0

    def get_settings(self):
        url = self.url_var.get().strip()
        if not url.startswith(("https://", "http://")):
            raise ValueError("Endpoint phải bắt đầu bằng http:// hoặc https://")
        try:
            limit = int(str(self.limit_var.get()).strip())
        except ValueError:
            raise ValueError("Ký tự/request phải là số nguyên.")
        if not 100 <= limit <= 12000:
            raise ValueError("Giới hạn ký tự phải nằm trong khoảng 100–12000.")
        try:
            concurrency = int(str(self.concurrency_var.get()).strip())
        except ValueError:
            raise ValueError("Số luồng song song phải là số nguyên.")
        if not 1 <= concurrency <= MAX_WORKERS_CAP:
            raise ValueError("Số luồng song song phải trong khoảng 1–{}.".format(MAX_WORKERS_CAP))
        try:
            file_delay = float(str(self.file_delay_var.get()).strip())
        except ValueError:
            raise ValueError("Chờ giữa file phải là số.")
        if file_delay < 0:
            raise ValueError("Chờ giữa file không được âm.")

        template = copy.deepcopy(DEFAULT_PAYLOAD)
        template["data"]["use_model"] = self.model_var.get().strip()
        template["data"]["mode"] = self.mode_var.get().strip()

        return {
            "url": url,
            "headers": dict(self.headers),
            "template": template,
            "limit": limit,
            "concurrency": concurrency,
            "file_delay": file_delay,
            "resume": bool(self.resume_var.get()),
        }

    def edit_headers(self):
        win = tk.Toplevel(self)
        win.title("Headers API nâng cao")
        win.geometry("680x460")
        win.transient(self)
        frame = ttk.Frame(win, padding=12)
        frame.pack(fill="both", expand=True)
        ttk.Label(frame, text="Nhập Headers định dạng JSON:").pack(anchor="w", pady=(0, 6))
        text = tk.Text(frame, wrap="none", font=("Consolas", 10))
        text.pack(fill="both", expand=True, pady=(0, 10))
        text.insert("1.0", json.dumps(self.headers, ensure_ascii=False, indent=2))

        def save():
            try:
                value = json.loads(text.get("1.0", "end-1c"))
                if not isinstance(value, dict) or not all(
                    isinstance(k, str) and isinstance(v, str) for k, v in value.items()
                ):
                    raise ValueError("Headers phải là JSON object gồm cặp chuỗi key/value.")
                self.headers = value
                win.destroy()
            except Exception as exc:
                messagebox.showerror("Headers không hợp lệ", str(exc), parent=win)

        ttk.Button(frame, text="Lưu Headers", command=save,
                   style="Accent.TButton").pack(anchor="e")

    def choose_output(self):
        initial = self.output_var.get().strip() or str(Path.home())
        folder = filedialog.askdirectory(
            title="Chọn thư mục lưu kết quả dùng chung", initialdir=initial)
        if folder:
            self.output_var.set(folder)

    def add_workspace(self, source_folder=None):
        self.tab_counter += 1
        workspace = Workspace(self, self.tab_counter)
        self.workspaces.append(workspace)
        self.notebook.add(workspace, text="Phiên {}".format(self.tab_counter))
        self.notebook.select(workspace)
        if source_folder is not None:
            workspace.folder_var.set(str(source_folder))
            workspace.scan_folder()
            self.notebook.tab(workspace, text=Path(source_folder).name)
        return workspace

    def load_folders_into_tabs(self):
        source_root = filedialog.askdirectory(
            title="Chọn thư mục cha chứa các thư mục JSON")
        if not source_root:
            return
        folders = sorted(
            (path for path in Path(source_root).iterdir() if path.is_dir()),
            key=lambda path: path.name.casefold(),
        )
        if not folders:
            messagebox.showinfo("Không có thư mục con",
                                "Thư mục đã chọn không chứa thư mục con nào.", parent=self)
            return

        dialog = tk.Toplevel(self)
        dialog.title("Chọn thư mục cần nạp vào tab")
        dialog.geometry("620x480")
        dialog.transient(self)
        dialog.grab_set()
        dialog.columnconfigure(0, weight=1)
        dialog.rowconfigure(1, weight=1)
        ttk.Label(dialog, text="Chọn các thư mục con trong:\n{}".format(source_root),
                  padding=(10, 10)).grid(row=0, column=0, sticky="w")
        folder_list = tk.Listbox(dialog, selectmode="extended")
        folder_list.grid(row=1, column=0, sticky="nsew", padx=10)
        for folder in folders:
            folder_list.insert("end", folder.name)
        folder_list.selection_set(0, "end")
        ttk.Label(dialog,
                  text="Tất cả tab sẽ lưu trực tiếp vào: {}".format(self.output_var.get().strip()),
                  foreground="#475569", padding=(10, 8)).grid(row=2, column=0, sticky="w")
        buttons = ttk.Frame(dialog, padding=(10, 0, 10, 10))
        buttons.grid(row=3, column=0, sticky="e")
        ttk.Button(buttons, text="Hủy", command=dialog.destroy).pack(side="right", padx=(6, 0))

        def create_tabs():
            selected = folder_list.curselection()
            if not selected:
                messagebox.showinfo("Chưa chọn thư mục", "Hãy chọn ít nhất một thư mục.",
                                    parent=dialog)
                return
            selected_folders = [folders[index] for index in selected]
            dialog.destroy()
            for folder in selected_folders:
                self.add_workspace(source_folder=folder)

        ttk.Button(buttons, text="Nạp vào tab", style="Accent.TButton",
                   command=create_tabs).pack(side="right")

    def run_all_tabs(self):
        if not self.output_var.get().strip():
            messagebox.showerror("Chưa chọn nơi lưu",
                                 "Vui lòng chọn thư mục kết quả chung.", parent=self)
            return
        try:
            settings = self.get_settings()
        except Exception as exc:
            messagebox.showerror("Cài đặt chưa hợp lệ", str(exc), parent=self)
            return

        started = skipped_running = skipped_empty = 0
        for workspace in self.workspaces:
            if workspace.is_running():
                skipped_running += 1
                continue
            if not workspace.selected_files():
                skipped_empty += 1
                continue
            if workspace.start_folder(settings=settings, show_errors=False):
                started += 1

        summary = (
            "Chạy all tab: đã bắt đầu {} tab; bỏ qua {} tab đang chạy, "
            "{} tab chưa có file được chọn.".format(started, skipped_running, skipped_empty)
        )
        if started:
            for workspace in self.workspaces:
                if workspace.is_running():
                    workspace.events.put(("log", summary))
        else:
            messagebox.showinfo("Không có tab để chạy", summary, parent=self)

    def close_current_workspace(self):
        selected = self.notebook.select()
        if not selected:
            return
        workspace = self.nametowidget(selected)
        if workspace.is_running():
            messagebox.showwarning("Tab đang chạy",
                                   "Hãy đợi tác vụ trong tab hoàn tất trước khi đóng.")
            return
        if len(self.workspaces) <= 1:
            messagebox.showinfo("Không thể đóng", "Cần giữ lại ít nhất một tab.")
            return
        self.notebook.forget(workspace)
        self.workspaces.remove(workspace)
        workspace.destroy()

    def on_close(self):
        running = [w for w in self.workspaces if w.is_running()]
        if running:
            if not messagebox.askyesno(
                "Đang xử lý", "Có {} tab đang chạy. Dừng các tab và thoát?".format(len(running))
            ):
                return
            for workspace in running:
                workspace.stop_worker()
        self.destroy()


# ============================ WORKSPACE ============================
class Workspace(ttk.Frame):
    def __init__(self, app, number):
        super().__init__(app.notebook, padding=8)
        self.app = app
        self.number = number
        self.events = queue.Queue()
        self.worker = None
        self.cancellation = None
        self.folder_path = None
        self.folder_files = []
        self.skipped_file_count = 0
        self.last_diagnostics = None
        self.diagnostics_history = []
        self.diagnostic_counter = 0
        self._build_ui()

        if number == 1 and Path(DEFAULT_SOURCE_DIR).is_dir():
            self.folder_var.set(DEFAULT_SOURCE_DIR)
            self.scan_folder()

        self.after(100, self._poll_events)

    def _build_ui(self):
        self.columnconfigure(0, weight=1)
        self.rowconfigure(1, weight=1)

        header = ttk.Frame(self)
        header.grid(row=0, column=0, sticky="ew", pady=(0, 6))
        ttk.Label(header, text="Phiên {}".format(self.number),
                  font=("Segoe UI", 11, "bold")).pack(side="left")
        self.diagnostics_btn = ttk.Button(
            header, text="Request / Response",
            command=self.show_diagnostics, state="disabled")
        self.diagnostics_btn.pack(side="right", padx=(8, 0))
        self.log_toggle_btn = ttk.Button(header, text="Ẩn nhật ký", command=self.toggle_log)
        self.log_toggle_btn.pack(side="right")

        work = ttk.PanedWindow(self, orient=tk.VERTICAL)
        work.grid(row=1, column=0, sticky="nsew")
        self.work_pane = work
        main = ttk.Frame(work)
        main.columnconfigure(0, weight=1)
        main.rowconfigure(0, weight=1)
        work.add(main, weight=3)

        self.inner_notebook = ttk.Notebook(main)
        self.inner_notebook.grid(row=0, column=0, sticky="nsew")
        self.folder_tab = ttk.Frame(self.inner_notebook, padding=12)
        self.text_tab = ttk.Frame(self.inner_notebook, padding=12)
        self.inner_notebook.add(self.folder_tab, text="Xử lý thư mục JSON")
        self.inner_notebook.add(self.text_tab, text="Biên tập văn bản")
        self._build_folder_tab()
        self._build_text_tab()

        bottom = ttk.LabelFrame(work, text="Nhật ký", padding=8)
        bottom.columnconfigure(0, weight=1)
        bottom.rowconfigure(0, weight=1)
        self.log_pane = bottom
        work.add(bottom, weight=1)
        self.log_text = tk.Text(bottom, height=6, wrap="word", font=("Consolas", 9),
                                bg="#f8fafc", fg="#1e293b", insertbackground="#1e293b",
                                state="disabled")
        self.log_text.grid(row=0, column=0, sticky="nsew")
        scroll = ttk.Scrollbar(bottom, orient="vertical", command=self.log_text.yview)
        scroll.grid(row=0, column=1, sticky="ns")
        self.log_text.configure(yscrollcommand=scroll.set)

        footer = ttk.Frame(self, padding=(0, 7, 0, 0))
        footer.grid(row=2, column=0, sticky="ew")
        footer.columnconfigure(0, weight=1)
        self.status_var = tk.StringVar(value="Sẵn sàng.")
        ttk.Label(footer, textvariable=self.status_var,
                  foreground="#334155").grid(row=0, column=0, sticky="w", padx=(0, 10))
        self.progress = ttk.Progressbar(footer, mode="determinate", maximum=100)
        self.progress.grid(row=0, column=1, sticky="ew", padx=(0, 10))
        self.stop_btn = ttk.Button(footer, text="Dừng phiên",
                                   command=self.stop_worker, state="disabled")
        self.stop_btn.grid(row=0, column=2, sticky="e")

    def toggle_log(self):
        if self.log_pane.winfo_manager():
            self.work_pane.forget(self.log_pane)
            self.log_toggle_btn.configure(text="Hiện nhật ký")
        else:
            self.work_pane.add(self.log_pane, weight=1)
            self.log_toggle_btn.configure(text="Ẩn nhật ký")

    def show_diagnostics(self):
        if not self.last_diagnostics:
            return
        dialog = tk.Toplevel(self)
        dialog.title("Request / Response — {}".format(self.last_diagnostics["label"]))
        dialog.geometry("900x700")
        dialog.minsize(650, 420)
        dialog.transient(self)
        dialog.columnconfigure(0, weight=1)
        dialog.rowconfigure(1, weight=1)

        selector = ttk.Frame(dialog, padding=(10, 10, 10, 0))
        selector.grid(row=0, column=0, sticky="ew")
        selector.columnconfigure(1, weight=1)
        ttk.Label(selector, text="Lần gọi API:").grid(row=0, column=0, padx=(0, 8))
        selected_diagnostic = tk.StringVar()
        diagnostic_picker = ttk.Combobox(
            selector, textvariable=selected_diagnostic,
            values=[item["label"] for item in reversed(self.diagnostics_history)],
            state="readonly")
        diagnostic_picker.grid(row=0, column=1, sticky="ew")

        pages = ttk.Notebook(dialog)
        pages.grid(row=1, column=0, sticky="nsew", padx=10, pady=10)
        text_widgets = {}
        for title, key in (("Request gửi đi", "request"), ("Response trả về", "response")):
            page = ttk.Frame(pages, padding=6)
            page.rowconfigure(0, weight=1)
            page.columnconfigure(0, weight=1)
            content = tk.Text(page, wrap="none", font=("Consolas", 10),
                              bg="#f8fafc", fg="#1e293b",
                              insertbackground="#1e293b", padx=8, pady=8)
            content.grid(row=0, column=0, sticky="nsew")
            vertical = ttk.Scrollbar(page, orient="vertical", command=content.yview)
            vertical.grid(row=0, column=1, sticky="ns")
            horizontal = ttk.Scrollbar(page, orient="horizontal", command=content.xview)
            horizontal.grid(row=1, column=0, sticky="ew")
            content.configure(yscrollcommand=vertical.set, xscrollcommand=horizontal.set)
            text_widgets[key] = content
            pages.add(page, text=title)

        ttk.Label(dialog,
                  text="Giữ tối đa 30 request gần nhất; token/cookie trong headers được che.",
                  foreground="#64748b").grid(row=2, column=0, sticky="w", padx=12, pady=(0, 10))
        diagnostics_by_label = {item["label"]: item for item in self.diagnostics_history}

        def display_diagnostic(_event=None):
            diagnostic = diagnostics_by_label.get(selected_diagnostic.get())
            if diagnostic is None:
                return
            for key, widget in text_widgets.items():
                widget.configure(state="normal")
                widget.delete("1.0", "end")
                widget.insert("1.0", diagnostic[key])
                widget.configure(state="disabled")

        diagnostic_picker.bind("<<ComboboxSelected>>", display_diagnostic)
        selected_diagnostic.set(self.last_diagnostics["label"])
        display_diagnostic()

    def _build_folder_tab(self):
        tab = self.folder_tab
        tab.columnconfigure(0, weight=1)
        tab.rowconfigure(1, weight=1)

        row1 = ttk.Frame(tab)
        row1.grid(row=0, column=0, sticky="ew", pady=(0, 7))
        row1.columnconfigure(1, weight=1)
        ttk.Label(row1, text="Thư mục nguồn").grid(row=0, column=0, sticky="w", padx=(0, 8))
        self.folder_var = tk.StringVar(value=DEFAULT_SOURCE_DIR)
        ttk.Entry(row1, textvariable=self.folder_var).grid(row=0, column=1, sticky="ew")
        ttk.Button(row1, text="Chọn...",
                   command=self.choose_folder).grid(row=0, column=2, padx=(8, 0))
        ttk.Button(row1, text="Quét lại",
                   command=self.scan_folder).grid(row=0, column=3, padx=(5, 0))

        frame = ttk.LabelFrame(tab, text="File JSON", padding=8)
        frame.grid(row=1, column=0, sticky="nsew")
        frame.columnconfigure(0, weight=1)
        frame.rowconfigure(0, weight=1)
        self.file_list = tk.Listbox(
            frame, selectmode="extended", exportselection=False, height=7,
            font=("Segoe UI", 10), bg="#ffffff", fg="#1e293b",
            selectbackground="#2563eb", selectforeground="#ffffff",
            relief="flat", highlightthickness=1, highlightbackground="#cbd5e1",
            activestyle="none")
        self.file_list.grid(row=0, column=0, sticky="nsew")
        sb = ttk.Scrollbar(frame, orient="vertical", command=self.file_list.yview)
        sb.grid(row=0, column=1, sticky="ns")
        self.file_list.configure(yscrollcommand=sb.set)
        self.file_list.bind("<<ListboxSelect>>", self.update_file_summary)

        self.summary_var = tk.StringVar(value="Chưa chọn thư mục nguồn.")
        ttk.Label(tab, textvariable=self.summary_var).grid(row=2, column=0, sticky="w", pady=(6, 3))
        actions = ttk.Frame(tab)
        actions.grid(row=3, column=0, sticky="ew", pady=4)
        self.select_all_var = tk.BooleanVar(value=True)
        ttk.Checkbutton(actions, text="Chọn tất cả",
                        variable=self.select_all_var,
                        command=self.toggle_selection).pack(side="left")
        ttk.Button(actions, text="Bỏ chọn",
                   command=self.clear_file_selection).pack(side="left", padx=(8, 0))
        self.folder_btn = ttk.Button(actions, text="Bắt đầu xử lý",
                                     command=self.start_folder, style="Accent.TButton")
        self.folder_btn.pack(side="right")
        ttk.Label(tab, text="File nguồn được giữ nguyên. Kết quả lưu vào thư mục chung phía trên.",
                  foreground="#64748b").grid(row=4, column=0, sticky="w", pady=(4, 0))

    def _build_text_tab(self):
        tab = self.text_tab
        tab.columnconfigure(0, weight=1)
        tab.rowconfigure(1, weight=1)
        tab.rowconfigure(4, weight=1)
        ttk.Label(tab, text="Văn bản gốc").grid(row=0, column=0, sticky="w", pady=(0, 5))
        text_options = {
            "wrap": "word", "font": ("Segoe UI", 11), "bg": "#ffffff",
            "fg": "#1e293b", "insertbackground": "#1e293b", "relief": "flat",
            "highlightthickness": 1, "highlightbackground": "#cbd5e1",
            "undo": True, "padx": 8, "pady": 8,
        }
        self.input_text = tk.Text(tab, height=6, **text_options)
        self.input_text.grid(row=1, column=0, sticky="nsew", pady=(0, 7))
        actions = ttk.Frame(tab)
        actions.grid(row=2, column=0, sticky="ew", pady=(0, 7))
        self.text_btn = ttk.Button(actions, text="Biên tập văn bản",
                                   command=self.start_text, style="Accent.TButton")
        self.text_btn.pack(side="left")
        self.save_btn = ttk.Button(actions, text="Lưu kết quả...",
                                   command=self.save_text, state="disabled")
        self.save_btn.pack(side="left", padx=7)
        ttk.Button(actions, text="Xóa văn bản",
                   command=lambda: self.input_text.delete("1.0", "end")).pack(side="left")
        ttk.Label(tab, text="Kết quả biên tập").grid(row=3, column=0, sticky="w", pady=(0, 5))
        self.result_text = tk.Text(tab, height=6, **text_options)
        self.result_text.grid(row=4, column=0, sticky="nsew")

    # -------------------- log & quét --------------------
    def log(self, message):
        self.log_text.configure(state="normal")
        self.log_text.insert("end", str(message).rstrip() + "\n")
        self.log_text.see("end")
        self.log_text.configure(state="disabled")

    def choose_folder(self):
        folder = filedialog.askdirectory(title="Chọn thư mục chứa file JSON")
        if folder:
            self.folder_var.set(folder)
            self.scan_folder()

    def scan_folder(self):
        source = self.folder_var.get().strip()
        if not source:
            messagebox.showinfo("Chưa chọn thư mục", "Vui lòng chọn thư mục nguồn trước.")
            return
        folder = Path(source)
        if not folder.is_dir():
            messagebox.showerror("Thư mục không hợp lệ", "Không tìm thấy:\n{}".format(folder))
            return
        valid, errors = [], []
        for path in sorted(folder.glob("*.json")):
            if path.stem.endswith(("_edited", "_monica_test", "_monica_output")):
                continue
            try:
                with path.open("r", encoding="utf-8-sig") as f:
                    data = json.load(f)
                if not isinstance(data, dict) or not isinstance(data.get("content"), list) or not data["content"]:
                    raise ValueError("thiếu content dạng danh sách hoặc content rỗng")
                valid.append(path)
            except Exception as exc:
                errors.append("{}: {}".format(path.name, exc))
        self.folder_path, self.folder_files = folder, valid
        self.skipped_file_count = len(errors)
        self.file_list.delete(0, "end")
        for path in valid:
            self.file_list.insert("end", path.name)
        self.select_all_var.set(True)
        self.toggle_selection()
        self.log("Quét {}: {} file hợp lệ.".format(folder, len(valid)))
        if errors:
            self.log("Một số file bị bỏ qua: " + " | ".join(errors[:10]))

    def toggle_selection(self):
        self.file_list.selection_clear(0, "end")
        if self.select_all_var.get():
            self.file_list.selection_set(0, "end")
        self.update_file_summary()

    def clear_file_selection(self):
        self.select_all_var.set(False)
        self.file_list.selection_clear(0, "end")
        self.update_file_summary()

    def update_file_summary(self, _event=None):
        selected_count = len(self.file_list.curselection())
        total_count = len(self.folder_files)
        self.select_all_var.set(total_count > 0 and selected_count == total_count)
        message = "Đã chọn {}/{} file".format(selected_count, total_count)
        if self.skipped_file_count:
            message += " · bỏ qua {} file lỗi".format(self.skipped_file_count)
        self.summary_var.set(message + ".")

    def selected_files(self):
        if self.select_all_var.get():
            return list(self.folder_files)
        return [self.folder_files[i] for i in self.file_list.curselection()
                if i < len(self.folder_files)]

    # -------------------- điều khiển worker --------------------
    def is_running(self):
        return self.worker is not None and self.worker.is_alive()

    def start_worker(self, target, *args):
        if self.is_running():
            messagebox.showwarning("Tab đang chạy",
                                   "Phiên {} đang xử lý một tác vụ.".format(self.number))
            return False
        self.cancellation = CancellationToken()
        self.folder_btn.configure(state="disabled")
        self.text_btn.configure(state="disabled")
        self.stop_btn.configure(state="normal")
        self.progress.configure(value=0, maximum=100)
        self.status_var.set("Đang xử lý...")
        self.worker = threading.Thread(
            target=target, args=(*args, self.cancellation), daemon=True)
        self.worker.start()
        return True

    def stop_worker(self):
        if not self.is_running() or self.cancellation is None:
            return
        self.cancellation.cancel()
        self.stop_btn.configure(state="disabled")
        self.status_var.set("Đang dừng tab...")
        self.log("Đã gửi yêu cầu dừng; request đang chạy sẽ bị hủy, "
                 "file hiện tại sẽ không được lưu.")

    # -------------------- tab văn bản --------------------
    def start_text(self):
        text = self.input_text.get("1.0", "end-1c")
        if not text.strip():
            messagebox.showinfo("Thiếu văn bản", "Vui lòng nhập văn bản cần biên tập.")
            return
        try:
            settings = self.app.get_settings()
        except Exception as exc:
            messagebox.showerror("Cài đặt chưa hợp lệ", str(exc))
            return
        if len(text) > settings["limit"]:
            messagebox.showerror(
                "Văn bản quá dài",
                "Văn bản có {} ký tự, vượt giới hạn {}/request.".format(len(text), settings["limit"]))
            return
        self.start_worker(self.worker_text, settings, text)

    def worker_text(self, settings, text, cancellation):
        try:
            cancellation.check()
            self.events.put(("log", "Gửi văn bản: {} ký tự...".format(len(text))))
            result, status, elapsed, ctype = call_api_with_retry(
                settings["url"], settings["headers"], copy.deepcopy(settings["template"]),
                make_content_payload(text), events=self.events,
                label="Phiên {} - văn bản".format(self.number), cancellation=cancellation)
            cancellation.check()
            self.events.put(("text_result", result))
            self.events.put(("log", "Hoàn tất: HTTP {} | {} ký tự | {}".format(
                status, len(result), ctype)))
            self.events.put(("status", "Biên tập văn bản hoàn tất."))
        except WorkerCancelled:
            self.events.put(("status", "Đã dừng tác vụ trong tab."))
            self.events.put(("log", "Đã dừng tác vụ theo yêu cầu."))
        except Exception as exc:
            self.events.put(("error", str(exc)))
        finally:
            self.events.put(("ready", None))

    def save_text(self):
        result = self.result_text.get("1.0", "end-1c")
        if not result.strip():
            messagebox.showinfo("Chưa có kết quả", "Vui lòng biên tập văn bản trước.")
            return
        path = filedialog.asksaveasfilename(
            title="Lưu văn bản đã biên tập", defaultextension=".txt",
            filetypes=[("Text", "*.txt"), ("JSON", "*.json"), ("All files", "*.*")])
        if not path:
            return
        try:
            if Path(path).suffix.lower() == ".json":
                content = [format_dialogue_paragraph(item)
                           for item in strip_style_prompt_items(parse_rewritten_items(result))]
                Path(path).write_text(
                    json.dumps({"content": content}, ensure_ascii=False, indent=2),
                    encoding="utf-8")
            else:
                Path(path).write_text(result, encoding="utf-8")
            self.log("Đã lưu kết quả: {}".format(path))
            messagebox.showinfo("Đã lưu", "Đã lưu kết quả:\n{}".format(path))
        except Exception as exc:
            messagebox.showerror("Lỗi lưu file", str(exc))

    # -------------------- xử lý thư mục --------------------
    def start_folder(self, settings=None, show_errors=True):
        def report_error(title, message):
            if show_errors:
                messagebox.showerror(title, message, parent=self)
            else:
                self.status_var.set(message)
                self.log(message)

        paths = self.selected_files()
        if not paths:
            if show_errors:
                messagebox.showinfo("Chưa có file",
                                    "Vui lòng chọn thư mục và quét file.", parent=self)
            return False
        output_text = self.app.output_var.get().strip()
        if not output_text:
            report_error("Chưa chọn nơi lưu", "Vui lòng chọn thư mục kết quả.")
            return False
        output = Path(output_text).resolve()
        try:
            if settings is None:
                settings = self.app.get_settings()
            for path in paths:
                if not path.is_file():
                    raise ValueError("Không tìm thấy file: {}".format(path))
        except Exception as exc:
            report_error("Không thể bắt đầu", str(exc))
            return False
        return self.start_worker(self.worker_folder, settings, paths, output)

    @staticmethod
    def _build_batches(originals, limit):
        batches, current, current_chars = [], [], 0
        budget = max(100, limit - 500)
        piece_limit = max(100, limit - 100)
        for idx, paragraph in enumerate(originals):
            pieces = split_long_text(paragraph, piece_limit)
            if len(pieces) > 1:
                if current:
                    batches.append(current)
                    current, current_chars = [], 0
                for piece in pieces:
                    batches.append([(idx, piece)])
                continue
            cost = len(json.dumps(paragraph, ensure_ascii=False)) + 4
            if current and current_chars + cost > budget:
                batches.append(current)
                current, current_chars = [], 0
            current.append((idx, paragraph))
            current_chars += cost
        if current:
            batches.append(current)
        return batches

    @staticmethod
    def _align_items_to_batch(batch, parsed):
        """Ánh xạ 1-1 không lặp dòng khi số lượng mục trả về (B) khác số mục gửi đi (A)."""
        a_count = len(batch)
        if a_count == 0:
            return []
        if not parsed:
            return [""] * a_count

        b_count = len(parsed)
        if b_count == a_count:
            return parsed

        # B > A: model tách thêm đoạn -> giữ A mục đầu, nối phần dư vào mục cuối (không lặp)
        if b_count > a_count:
            aligned = list(parsed[:a_count])
            extra_items = parsed[a_count:]
            if aligned:
                aligned[-1] = (aligned[-1] + " " + " ".join(extra_items)).strip()
            return aligned

        # B < A: model gộp đoạn -> gán mỗi item vào đúng 1 vị trí, các vị trí còn lại để "" (không lặp)
        aligned = [""] * a_count
        for j, text in enumerate(parsed):
            target_idx = min(a_count - 1, (j * a_count) // b_count)
            if not aligned[target_idx]:
                aligned[target_idx] = text
            else:
                aligned[target_idx] = (aligned[target_idx] + " " + text).strip()
        return aligned

    def _run_batches(self, batches, url, headers, template, cancellation, label, max_workers):
        """Chạy các nhóm (song song nếu >1 luồng), ghép lại theo idx không bắt buộc khớp số lượng."""
        total = len(batches)
        results, diag_buckets = {}, {}

        def run_one(batch_index, batch):
            cancellation.check()
            local_diag = []
            request_content = make_items_payload([p for _, p in batch])
            self.events.put(("log", "  [{}] nhóm {}/{}: {} mục, {} ký tự".format(
                label, batch_index, total, len(batch), len(request_content))))
            result, status, elapsed, ctype = call_api_with_retry(
                url, headers, copy.deepcopy(template), request_content,
                events=self.events, label="{} — nhóm {}".format(label, batch_index),
                cancellation=cancellation, diagnostics=local_diag)
            cancellation.check()
            parsed = strip_style_prompt_items(parse_rewritten_items(result))
            if len(parsed) != len(batch):
                self.events.put(("log", "  [{}] nhóm {}: gửi {} mục, nhận {} mục (tự căn chỉnh).".format(
                    label, batch_index, len(batch), len(parsed))))
            aligned = self._align_items_to_batch(batch, parsed)
            return batch_index, batch, aligned, local_diag

        workers = max(1, min(max_workers, total))
        if workers == 1:
            for i, batch in enumerate(batches, 1):
                bi, b, aligned, diag = run_one(i, batch)
                results[bi] = (b, aligned)
                diag_buckets[bi] = diag
        else:
            with ThreadPoolExecutor(max_workers=workers) as pool:
                future_map = {pool.submit(run_one, i, b): i for i, b in enumerate(batches, 1)}
                try:
                    for fut in as_completed(future_map):
                        bi, b, aligned, diag = fut.result()
                        results[bi] = (b, aligned)
                        diag_buckets[bi] = diag
                except Exception:
                    for fut in future_map:
                        fut.cancel()
                    raise

        merged = {}
        for i in sorted(results):
            batch, aligned = results[i]
            for (idx, _), text in zip(batch, aligned):
                if text:
                    merged.setdefault(idx, []).append(text)

        all_indices = [idx for batch in batches for idx, _ in batch]
        max_idx = max(all_indices) if all_indices else -1
        final_items = []
        for i in range(max_idx + 1):
            parts = merged.get(i, [])
            joined = " ".join(parts).strip()
            if joined:
                final_items.append(joined)

        diagnostics_out = []
        for i in sorted(diag_buckets):
            diagnostics_out.extend(diag_buckets[i])
        return final_items, diagnostics_out

    def worker_folder(self, settings, paths, output_dir, cancellation):
        started = time.time()
        success = failed = skipped = 0
        total_files = len(paths)
        url, headers = settings["url"], settings["headers"]
        template, limit = settings["template"], settings["limit"]
        concurrency = settings["concurrency"]
        file_delay, resume = settings["file_delay"], settings["resume"]

        try:
            output_dir.mkdir(parents=True, exist_ok=True)
            debug_dir = output_dir / "debug"
            for file_index, source_path in enumerate(paths, 1):
                cancellation.check()
                target = output_dir / "{}_edited.json".format(source_path.stem)

                if resume and target.exists():
                    skipped += 1
                    self.events.put(("log", "\n[{}/{}] ⏭ Bỏ qua (đã có): {}".format(
                        file_index, total_files, target.name)))
                    self.events.put(("progress", file_index * 100 / total_files))
                    continue

                if file_index > 1 and file_delay > 0:
                    self.events.put(("status", "Nghỉ {:.0f}s trước file {}/{}...".format(
                        file_delay, file_index, total_files)))
                    cancellation.wait(file_delay)

                file_diagnostics = []
                file_start = time.time()
                try:
                    cancellation.check()
                    self.events.put(("status", "Đang xử lý {}/{}: {}".format(
                        file_index, total_files, source_path.name)))
                    self.events.put(("progress", (file_index - 1) * 100 / total_files))
                    self.events.put(("log", "\n[{}/{}] {}".format(
                        file_index, total_files, source_path.name)))

                    with source_path.open("r", encoding="utf-8-sig") as f:
                        chapter = json.load(f)
                    if not isinstance(chapter, dict) or not isinstance(chapter.get("content"), list):
                        raise ValueError("JSON không có content dạng danh sách")

                    originals, has_title = [], False
                    if isinstance(chapter.get("title"), str) and chapter["title"].strip():
                        originals.append(chapter["title"])
                        has_title = True
                    content_originals = [str(p) for p in chapter["content"]]
                    if not content_originals and not has_title:
                        raise ValueError("content và title đều rỗng")
                    originals.extend(content_originals)

                    batches = self._build_batches(originals, limit)
                    self.events.put(("log", "Tổng {} mục; chia {} nhóm; chạy {} luồng.".format(
                        len(originals), len(batches), concurrency)))

                    final_items, file_diagnostics = self._run_batches(
                        batches, url, headers, template, cancellation,
                        label=source_path.name, max_workers=concurrency)

                    if has_title:
                        if not final_items:
                            raise ValueError("Kết quả trả về rỗng.")
                        chapter["title"] = final_items[0]
                        chapter["content"] = final_items[1:]
                    else:
                        chapter["content"] = final_items

                    chapter["content"] = [format_dialogue_paragraph(x) for x in chapter["content"]]
                    if not chapter["content"]:
                        raise ValueError("Nội dung sau biên tập rỗng.")

                    cancellation.check()
                    temp_path = target.with_suffix(target.suffix + ".tmp")
                    with temp_path.open("w", encoding="utf-8", newline="\n") as f:
                        json.dump(chapter, f, ensure_ascii=False, indent=2)
                        f.write("\n")
                    os.replace(temp_path, target)
                    success += 1
                    self.events.put(("log", "Đã lưu: {} ({:.1f}s)".format(
                        target.name, time.time() - file_start)))
                except (QuotaExceededError, WorkerCancelled):
                    raise
                except Exception as exc:
                    failed += 1
                    self.events.put(("log", "LỖI file {}: {}".format(source_path.name, exc)))
                finally:
                    if file_diagnostics:
                        try:
                            write_debug_files(debug_dir, source_path, file_diagnostics)
                            self.events.put(("log", "Đã lưu debug: {}_{{request,response}}.json".format(
                                debug_dir / source_path.stem)))
                        except OSError as exc:
                            self.events.put(("log", "LỖI lưu debug {}: {}".format(
                                source_path.name, exc)))
                    self.events.put(("progress", file_index * 100 / total_files))

            elapsed = time.time() - started
            self.events.put(("status", "Hoàn tất: thành công {}, lỗi {}, bỏ qua {} ({:.1f}s).".format(
                success, failed, skipped, elapsed)))
            self.events.put(("log", "\nTỔNG KẾT: thành công {}, lỗi {}, bỏ qua {}, thời gian {:.1f}s.".format(
                success, failed, skipped, elapsed)))
        except WorkerCancelled:
            elapsed = time.time() - started
            self.events.put(("status", "Đã dừng: xong {}, lỗi {}, bỏ qua {} ({:.1f}s).".format(
                success, failed, skipped, elapsed)))
            self.events.put(("log", "\nĐÃ DỪNG: thành công {}, lỗi {}, bỏ qua {}, thời gian {:.1f}s.".format(
                success, failed, skipped, elapsed)))
        except QuotaExceededError as exc:
            self.events.put(("error", str(exc)))
            self.events.put(("status", "Dừng batch do API hết hạn mức."))
        except Exception as exc:
            self.events.put(("error", str(exc)))
        finally:
            self.events.put(("ready", None))

    # -------------------- vòng lặp sự kiện --------------------
    def _poll_events(self):
        try:
            while True:
                kind, value = self.events.get_nowait()
                if kind == "log":
                    self.log(value)
                elif kind == "status":
                    self.status_var.set(value)
                elif kind == "progress":
                    self.progress.configure(value=max(0, min(100, float(value))))
                elif kind == "text_result":
                    self.result_text.delete("1.0", "end")
                    self.result_text.insert("1.0", value)
                    self.save_btn.configure(state="normal")
                elif kind == "diagnostic":
                    diagnostic = dict(value)
                    self.diagnostic_counter += 1
                    diagnostic["label"] = "{}. {}".format(
                        self.diagnostic_counter, value["label"])
                    self.diagnostics_history.append(diagnostic)
                    self.diagnostics_history = self.diagnostics_history[-30:]
                    self.last_diagnostics = diagnostic
                    self.diagnostics_btn.configure(state="normal")
                    self.log("Đã ghi nhận request/response: {}".format(diagnostic["label"]))
                elif kind == "error":
                    self.log("LỖI: " + value)
                    messagebox.showerror("Lỗi xử lý", value, parent=self)
                elif kind == "ready":
                    self.folder_btn.configure(state="normal")
                    self.text_btn.configure(state="normal")
                    self.stop_btn.configure(state="disabled")
        except queue.Empty:
            pass
        if self.winfo_exists():
            self.after(100, self._poll_events)


if __name__ == "__main__":
    app = MonicaDynamicApp()
    app.mainloop()
