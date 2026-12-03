# Tung Viet - App Báo giá

Trang công khai hiển thị bảng báo giá dự án. Ai cũng xem được; tài khoản nội bộ
(`admin` / `editor`) đăng nhập để thêm / sửa / xoá hạng mục.

App độc lập, dùng chung API `GET /api/estimates` với backend `server/` — không
cần sửa server.

## Yêu cầu

- Node.js v18.x trở lên
- Backend (`server/`) đang chạy ở `https://tungviet.fun`

## Cài đặt

```bash
cd estimate
npm install
```

## Chạy ở chế độ dev

```bash
cd estimate
npm run dev
```

App chạy tại http://localhost:5174. Vite proxy `/api` và `/uploads` về backend
local (cấu hình bằng `VITE_API_TARGET` trong `.env.development`).

> Vì request đi qua Vite proxy nên không bị CORS chặn. Nếu bạn đổi
> `VITE_API_URL` sang domain backend khác, cần thêm origin của app vào
> `EXTRA_ORIGINS` (hoặc `DEV_ALLOWED_ORIGINS`) trong `server/src/server.js`.

## Build

```bash
cd estimate
npm run build
```

Kết quả nằm ở `estimate/dist`.

## Deploy lên Vercel

1. Import repo vào Vercel, chọn **Root Directory** = `estimate`.
2. Framework preset: **Vite** (build command `npm run build`, output `dist`).
3. File `vercel.json` đã có sẵn rewrite `/api/*` → `https://tungviet.fun/api/*`
   và fallback về `index.html` cho SPA routing.

Biến môi trường cần đặt trên Vercel:

| Biến | Giá trị | Ghi chú |
| --- | --- | --- |
| `VITE_API_URL` | `/api` | Bắt buộc — đi qua rewrite của Vercel |

## Cấu trúc

```
estimate/
├── index.html
├── vite.config.js            # port 5174 + proxy /api
├── tailwind.config.js
├── postcss.config.js
├── vercel.json               # rewrite /api + SPA fallback
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── api/
    │   ├── axiosClient.js    # tự gắn Bearer token
    │   └── estimateApi.js
    ├── context/AuthContext.jsx
    ├── utils/sanitize.js
    ├── components/
    │   ├── SEO.jsx           # bản public (index, follow)
    │   ├── Header.jsx
    │   ├── LoginModal.jsx
    │   ├── StatCard.jsx  Modal.jsx  ConfirmModal.jsx
    │   ├── RichText.jsx  RichEditor.jsx
    │   ├── EstimateTable.jsx
    │   ├── EstimateFormModal.jsx
    │   └── Skeleton.jsx
    └── pages/EstimatePage.jsx
```

## API dùng

| Nhu cầu | Endpoint | Quyền |
| --- | --- | --- |
| Xem danh sách | `GET /api/estimates` | Công khai |
| Lấy 1 hạng mục | `GET /api/estimates/:id` | Công khai |
| Thêm | `POST /api/estimates/item` | admin/editor |
| Sửa | `PUT /api/estimates/item/:id` | admin/editor |
| Xoá | `DELETE /api/estimates/item/:id` | admin/editor |
| Đăng nhập | `POST /api/auth/login` | Công khai |

App **không** dùng `POST /api/estimates` (bulk `saveBatch`) vì route đó xoá toàn
bộ collection rồi insert lại — sẽ mất nội dung đã biên tập.
