# AI-Multimodel-Chat: Lightweight AI Analyst 

## Mục tiêu Dự án (Project Goal)

Dự án **AI-Multimodel-Chat** là một ứng dụng chat đa năng được xây dựng để khai thác sức mạnh của các mô hình ngôn ngữ lớn (LLM), cụ thể là **OpenAI GPT-4o**, nhằm hỗ trợ ba chức năng cốt lõi:

1.  **Hội thoại Đa lượt:** Ghi nhớ và duy trì ngữ cảnh trong các cuộc trò chuyện liên tục.
2.  **Trò chuyện về Hình ảnh (Image Chat):** Phân tích và trả lời các câu hỏi về hình ảnh do người dùng tải lên.
3.  **Phân tích Dữ liệu CSV (CSV Data Chat):** Cung cấp khả năng phân tích dữ liệu nhanh chóng từ file CSV được tải lên hoặc dán URL thô.

## Yêu cầu Chức năng (Functional Requirements)

| Tính năng | Mô tả Chức năng Đã Triển khai |
| :--- | :--- |
| **Core Chat** | Hỗ trợ hội thoại đa lượt (multi-turn conversation). Lịch sử được duy trì và hiển thị. |
| **Giao diện Chat** | Hiển thị vai trò (User/Assistant) và thời gian. Hỗ trợ hiển thị Markdown cơ bản và bảng dữ liệu chuyên nghiệp. |
| **Trạng thái** | Xử lý trạng thái tải (Loading) rõ ràng khi chờ phản hồi từ LLM hoặc xử lý file. |
| **Image Chat** | Cho phép tải lên file **PNG/JPG/JPEG**. Hiển thị bản xem trước (`ChatImagePreview`) trong giao diện nhập liệu. |
| **CSV Data Input**| Hỗ trợ tải file CSV (`File upload`) hoặc dán **URL thô (Raw URL)** từ các dịch vụ như GitHub. |
| **CSV Data Analysis**| Sử dụng **Function Calling (Tools)** của OpenAI để phân tích dữ liệu, bao gồm: `Summarize the dataset`, `Show basic stats for numeric columns`, `Which column has the most missing values?`, và `Plot a histogram`. |
| **Data Output** | Hiển thị kết quả phân tích dữ liệu dưới dạng **văn bản giải thích chi tiết**, theo sau là **bảng Markdown** được định dạng gọn gàng, hoặc **biểu đồ Histogram** (dạng Base64 PNG). |

## Cấu trúc Dự án (Project Structure)

Dự án được phân tách rõ ràng giữa Frontend (React/Vite) và Backend (FastAPI/Python), tuân thủ nguyên tắc **Clear, Readable Code** và **Sensible Structure**.

### Backend (Python/FastAPI)

Tập trung vào việc tách biệt logic Business/API, logic LLM (Prompts/Tools) và logic Xử lý Dữ liệu.

```
backend/
├── src/
│   ├── api/                 # Endpoint logic
│   │   └── chat.py          # FastAPI router cho /api/chat/message, /health
│   ├── core/                # Cài đặt cốt lõi và định nghĩa LLM
│   │   ├── config.py        # Cấu hình Settings (OPENAI_API_KEY, CORS, MODEL_NAME)
│   │   ├── prompts.py       # (MỚI) Định nghĩa chuỗi SYSTEM_PROMPT cho LLM
│   │   └── tools.py         # (MỚI) Định nghĩa JSON schema cho tất cả các Function Calling (Tools)
│   ├── models/              # Định nghĩa Pydantic Schemas
│   │   └── schemas.py       # ChatRequest, ChatResponse, Message, Content
│   ├── services/            # Business Logic Cốt lõi
│   │   └── chat_service.py  # Chứa class ChatService: Logic vận hành LLM, xử lý vòng lặp Tool Calling.
│   └── utils/               # Các hàm tiện ích độc lập
│       ├── data_analyzer.py # Class DataAnalyzer: Xử lý Pandas, Matplotlib, thống kê.
│       └── formatters.py    # (MỚI) Xử lý định dạng đầu ra đa ngôn ngữ (process_final_output).
├── venv/
├── .env                     # Chứa khóa API và cấu hình môi trường
└── main.py                  # Khởi tạo ứng dụng FastAPI
```

### Frontend (React/Vite)

Tổ chức theo các khối chức năng (components, hooks, services).

```
frontend/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── chat/            # Components chính của Chat UI
│   │   │   ├── ChatContainer.jsx
│   │   │   ├── ChatCSVInput.jsx # Xử lý tải CSV/URL (Đã fix lỗi nested form)
│   │   │   ├── ChatImagePreview.jsx
│   │   │   ├── ChatInput.jsx
│   │   │   └── ChatMessage.jsx # Hiển thị Markdown, Biểu đồ Base64, Bảng
│   │   └── common/
│   │       └── Loading.jsx
│   ├── hooks/
│   │   └── useChat.js       # Logic quản lý state chat, history, fetch API
│   ├── services/
│   │   └── api.js           # Xử lý các lệnh gọi API (bao gồm cả logic tải URL CSV)
│   └── utils/
│       └── csvUtils.js      # Logic xử lý đọc và tải nội dung CSV từ File/URL
└── package.json
```

-----

## ⚙️ Hướng dẫn Chạy Local (How to Run Locally)

### 1\. Yêu cầu Hệ thống

  * **Node.js:** v18+ (Sử dụng v22.17.0)
  * **Python:** v3.8+ (Sử dụng v3.9.12)
  * **OpenAI API Key**

### 2\. Thiết lập Backend (Python)

```bash
# 1. Tạo và kích hoạt môi trường ảo
python -m venv venv
source venv/bin/activate  # Linux/macOS
# hoặc
.\venv\Scripts\activate   # Windows PowerShell

# 2. Cài đặt các thư viện Python cần thiết
pip install -r requirements.txt

# 3. Tạo file .env
touch .env
# Mở file .env và điền khóa API của bạn
# (Tạo một khóa mới không cần commit vào Git)
echo "OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" > .env

# 4. Chạy server FastAPI
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Server backend sẽ chạy tại **`http://localhost:8000`**.

### 3\. Thiết lập Frontend (React/Vite)

```bash
# 1. Di chuyển vào thư mục frontend
cd frontend

# 2. Cài đặt các dependencies Node.js
npm install

# 3. Chạy ứng dụng React
npm run dev
```

Ứng dụng frontend sẽ chạy tại **`http://localhost:5173/`**.

### 4\. Kiểm tra URL CSV Thô

Để kiểm tra chức năng **Paste CSV URL**, hãy đảm bảo bạn sử dụng định dạng **RAW URL** để tránh lỗi CORS:

**URL SAI:** `https://github.com/danh12004/data/blob/main/samples.csv`

**URL ĐÚNG (RAW):** `https://raw.githubusercontent.com/danh12004/data/main/samples.csv`

-----

## Video Demo (Short Video Demo Features)
[🎥 Xem Video Demo trên Google Drive](https://drive.google.com/file/d/1d3ezZppvaicnFmqPxJCk9-YHA2_CDPqL/view?usp=sharing)

-----

## Quá trình Phát triển (Development Notes)

Tôi đã sử dụng **GPT-4o** và **Vibe Coding** để xây dựng ứng dụng, với các quyết định thiết kế chính như sau:

1.  **Architecture:** Sử dụng kiến trúc Microservice đơn giản (FastAPI + React) để tách biệt logic xử lý file/API (Python) và UI (JavaScript).
2.  **Tool Orchestration:** Toàn bộ logic phân tích dữ liệu CSV được thực hiện bằng **OpenAI Function Calling (Tools)**. `ChatService` đóng vai trò là **Orchestrator**, quyết định khi nào gọi tool và trả kết quả của tool (`DataAnalyzer`) trở lại LLM để tạo phản hồi cuối cùng.
3.  **Code Organization:**
      * Tách **System Prompt** và **Tool Definitions** vào các file riêng biệt (`src/core/prompts.py`, `src/core/tools.py`) để logic `ChatService` chỉ tập trung vào việc quản lý API và cuộc hội thoại.
      * Tách biệt logic **Phân tích Dữ liệu** (`DataAnalyzer`) và **Định dạng Output** (`formatters.py`) để dễ dàng thay thế thư viện phân tích hoặc cấu trúc output.
4.  **Error Handling & UX:**
      * Khắc phục lỗi **"nested form"** trong `<ChatCSVInput.jsx>` bằng cách thay `<form>` lồng bằng `<div>`.
      * Sửa lỗi **CORS/Raw URL** bằng cách hướng dẫn người dùng sử dụng Raw URL và thiết kế frontend để xử lý URL đó.
      * Đảm bảo **tính nhất quán ngôn ngữ** (Anh/Việt) cho cả văn bản và **Biểu đồ Matplotlib** bằng cách truyền `user_lang` qua các lớp.