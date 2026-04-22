# Hướng dẫn Chạy Dự án trên VPS (Zentrix Notification Server)

Tài liệu này hướng dẫn cách thiết lập và khởi chạy dự án **zentrix-noti** trên môi trường VPS.

## 1. Yêu cầu Hệ thống (Prerequisites)

Trước khi bắt đầu, hãy đảm bảo VPS của bạn đã cài đặt:
- **Docker** & **Docker Compose**
- **Git**
- **Traefik** (đang chạy và có thể kết nối tới Docker network `zentrix-noti`)

## 2. Thiết lập Ban đầu

### Bước 1: Clone dự án
Nếu chưa có code trên VPS, hãy clone repository về thư mục mong muốn (ví dụ: `/home/moltbot/server/zentrix-noti`):

```bash
git clone <repository_url> /home/moltbot/server/zentrix-noti
cd /home/moltbot/server/zentrix-noti
```

### Bước 2: Tạo file môi trường (.env)
Tạo file `.env` trong thư mục `noti-server` với các biến cần thiết:

```bash
cd noti-server
nano .env
```

Nội dung tham khảo:
```env
DATABASE_URL="mongodb+srv://<user>:<password>@<cluster>.mongodb.net/noti_server?retryWrites=true&w=majority"
PORT=5000
ALLOWED_ORIGINS="https://zentrix.app,https://admin.zentrix.app"
NODE_ENV=production
```

### Bước 3: Tạo Docker Network
Dự án sử dụng mạng riêng biệt `zentrix-noti` để giao tiếp với Traefik. Hãy tạo nó trước khi chạy compose:

```bash
docker network create zentrix-noti
```

## 3. Khởi chạy Dự án

Sử dụng `Makefile` đã được chuẩn bị sẵn để build và chạy container:

```bash
# Build và chạy server ở chế độ production
make prod-up
```

Lệnh này sẽ thực hiện:
1. Đảm bảo network `zentrix-noti` tồn tại.
2. Build Docker image từ `Dockerfile`.
3. Khởi chạy container `zentrix-noti` ở chế độ chạy ngầm (`-d`).

## 4. Quản lý và Kiểm tra

### Kiểm tra Logs
Để xem log của server đang chạy:
```bash
make logs
```

### Dừng Server
Để dừng container:
```bash
make prod-down
```

### Dọn dẹp tài nguyên
Để xóa các Docker image cũ không còn sử dụng (giúp tiết kiệm ổ cứng VPS):
```bash
make prune
```

## 5. Tự động hóa với GitHub Actions

Dự án đã được cấu hình CI/CD qua file `.github/workflows/deploy.yml`. Để tự động deploy khi push code lên nhánh `main`, bạn cần cấu hình các **Actions Secrets** trên GitHub repository:

- `VPS_HOST`: Địa chỉ IP hoặc tên miền của VPS.
- `VPS_USER`: Tên người dùng SSH (ví dụ: `moltbot`).
- `VPS_SSH_KEY`: Private key để SSH vào VPS.
- `VPS_PORT`: Port SSH (mặc định dự án đang dùng `23`).

---
*Chúc bạn thành công!*
