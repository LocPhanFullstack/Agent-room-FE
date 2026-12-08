# Routine - CX Office (Frontend)

Giao diện điều hành văn phòng AI Agent 3D Isometric (**Căn cứ Sao Hỏa**), kết nối realtime với `routine-office-be` qua REST API và Server-Sent Events (SSE).

## Tính năng chính

- **Không gian 3D Isometric (Three.js):**
  - Mô phỏng 15 phòng ban (`Phòng CX`, `Phòng Marketing`, `Phòng Initiative`, `Phòng Gaming`, `Phòng IT`, `Phòng họp`, `Phòng Content`, `Team BI`, `Lễ tân`, `Phòng Zalo`, `Phòng CS`, `Pantry`, `Team QA-QC`, `Phòng Dự án`, `Phòng Finance`) và bệ phóng tên lửa Sao Hỏa.
  - Hỗ trợ kéo để xoay, cuộn để phóng to/thu nhỏ, `Tự xoay`, `Toàn cảnh` và bấm trực tiếp vào phòng/nhãn để xem chi tiết.
  - Nhân vật 3D di chuyển giữa các phòng kèm bóng thoại trạng thái theo thời gian thực.
- **Quản lý & Duyệt đầu việc (`Human-in-the-loop`):**
  - Giao việc mới (`+ Giao việc`) đến từng phòng ban.
  - Xem trực tiếp nội dung đầu ra do AI tạo và nhận xét kiểm định của `Team QA-QC`.
  - Bấm **Duyệt** để hoàn thành hoặc **Trả lại** kèm góp ý để AI tự sửa lại.
  - Bấm **Lịch sử** để xem toàn bộ nhật ký xử lý (`task_logs`) từ Backend.
- **Tự thêm AI Agent riêng (`+ Thêm Agent`):**
  - Hỗ trợ gắn **Gemini**, **OpenAI (GPT)**, **Anthropic (Claude)** hoặc **Custom / Ollama / Groq / OpenRouter** kèm nút **Kiểm tra kết nối AI**.
- **Theo dõi KPI & Thời gian thực:**
  - Đồng hồ cập nhật từng giây, trạng thái kết nối Backend (`BE: Gemini AI` / `BE: Demo AI` / `BE: Mất kết nối`), nút **Làm mới** đồng bộ DB và **Reset DB** có xác nhận.

## Công nghệ sử dụng

- React 18 + Vite 6
- Three.js (`OrbitControls`)
- Tailwind CSS + Lucide React

## Cấu trúc thư mục

```text
src/
├── components/
│   ├── AddAgentModal.jsx     # Form thêm Agent & cấu hình AI Provider riêng
│   ├── AssignTaskModal.jsx   # Form giao việc mới
│   ├── KpiBar.jsx            # 5 thẻ KPI tổng quan
│   ├── MarsOffice3D.jsx      # Bản đồ 3D Isometric & nhân vật
│   ├── RoomSidebar.jsx       # Chi tiết phòng, agent, duyệt task & lịch sử
│   └── TopBar.jsx            # Thanh điều hướng, đồng hồ realtime & trạng thái BE
├── engine/
│   └── simulation.js         # Hàm tính thống kê phòng và KPI
├── services/
│   └── api.js                # Client gọi REST API & SSE tới Backend
├── App.jsx
├── main.jsx
└── index.css
```

## Chạy ở Local

Yêu cầu **Node.js >= 20** và Backend `routine-office-be` đang chạy tại `http://127.0.0.1:4000`.

```bash
npm install
npm run start
```

Mở trình duyệt tại: `http://127.0.0.1:5173/`

> Nếu dùng PowerShell trên Windows bị chặn script `npm.ps1`, chạy `npm.cmd run start` hoặc bật `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

## Biến môi trường & Deploy (Vercel)

Tạo file `.env` (tham khảo `.env.example`) hoặc cấu hình Environment Variable trên Vercel:

```env
VITE_API_URL=https://your-backend-domain.onrender.com/api
```

- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- File `vercel.json` đã được cấu hình sẵn SPA rewrite.
