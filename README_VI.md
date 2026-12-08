# SMART EXAM PRO 2.0 – Hệ thống thi thử trực tuyến toàn trường

Kết nối giáo viên – Đồng hành học sinh – Đổi mới kiểm tra đánh giá.

Phiên bản này chạy trên **GitHub Pages (giao diện) + Firebase gói Spark miễn phí (đăng nhập, dữ liệu)**, không cần Cloud Functions và không cần thanh toán.

## 1. Phạm vi bản này (phần lõi thi thử)

Đã có: đăng nhập và phân quyền 3 vai trò, quản lý giáo viên/học sinh/lớp/môn, nhập học sinh từ Excel/CSV, ngân hàng câu hỏi (4 dạng, công thức KaTeX, nhập/xuất Excel), tạo đề thủ công hoặc theo ma trận, giao theo lớp/khối, phòng thi (đồng hồ theo máy chủ, tự lưu, tự nộp, đánh dấu câu, chịu mất mạng ngắn), chấm điểm, chấm tự luận, báo cáo và xuất Excel, nhật ký hoạt động.

**Chưa có (nói rõ để không hiểu nhầm):** trợ lý AI Gemini; chấm tự động ngay khi nộp; admin đặt lại mật khẩu học sinh; ảnh tải lên (chỉ chèn bằng đường dẫn URL); thống kê xếp hạng; kiểm thử tự động giao diện và trên Chrome/Edge/điện thoại. Chi tiết ở `TEST_REPORT.md`.

## 2. Giới hạn cần biết khi dùng GitHub Pages + Spark

- GitHub Pages chỉ là nơi đặt web tĩnh. Mọi dữ liệu nằm ở Firebase và được bảo vệ bằng `firestore.rules`.
- **Chấm điểm do giáo viên/quản trị viên bấm nút “Chấm điểm”** trên trang kỳ thi (đáp án chỉ giáo viên đọc được nên trình duyệt học sinh không chấm được). Bài hết giờ mà học sinh chưa nộp cũng được chốt ở bước này.
- Khóa Firebase web (apiKey…) là thông tin công khai theo thiết kế của Firebase; an toàn dữ liệu nhờ Security Rules. **Không** đưa service account, mật khẩu, khóa Gemini lên GitHub.
- Giáo viên đọc được danh sách học sinh toàn trường (cần để xem danh sách lớp được giao); dữ liệu bài làm/điểm vẫn tách theo giáo viên tạo kỳ thi.
- Khuyến nghị: dùng GitHub Pages cho bản thi thật chỉ khi nhà trường chấp nhận các giới hạn trên. Nếu cần AI/chấm tự động, chuyển sang Firebase Hosting + Cloud Functions (gói Blaze, nhớ đặt cảnh báo ngân sách).

## 3. Tạo Firebase (làm một lần)

1. Vào https://console.firebase.google.com → **Add project** (tên tùy ý, tắt Google Analytics).
2. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable**.
3. **Build → Firestore Database → Create database** (chọn vùng gần nhất, ví dụ `asia-southeast1`, chế độ Production).
4. **Project settings → Your apps → Web (`</>`)** → đăng ký ứng dụng → sao chép các giá trị `firebaseConfig`.
5. **Authentication → Settings → Authorized domains → Add domain**: thêm `TÊN-GITHUB.github.io`.
6. Đưa luật bảo mật lên Firestore (chọn một cách):
   - Cách dễ: Firestore → **Rules** → dán toàn bộ nội dung file `firestore.rules` → **Publish**.
   - Cách dòng lệnh: `npx firebase-tools login`, `npx firebase-tools use --add`, rồi `npx firebase-tools deploy --only firestore`.

## 4. Tạo tài khoản quản trị đầu tiên (bootstrap an toàn)

Không có trang đăng ký công khai, nên chỉ người quản trị Firebase mới tạo được admin đầu tiên:

1. Firebase Console → **Authentication → Users → Add user**: nhập email và mật khẩu mạnh của quản trị viên. Sao chép **User UID**.
2. **Firestore Database → Start collection** `users` → Document ID = **User UID** vừa sao chép, thêm các trường (đều kiểu string trừ ghi chú):
   - `role` = `admin`
   - `name` = `Họ tên quản trị viên`
   - `email` = email vừa tạo
   - `disabled` = `false` (boolean)
3. Đăng nhập vào web bằng email đó. Từ đây mọi tài khoản khác do admin tạo trong giao diện; người dùng không thể tự nâng quyền (luật cấm ghi vào `users`).

## 5. Triển khai lên GitHub Pages

1. Tạo repository trên GitHub (có thể để **Private** nếu gói của bạn cho phép Pages; không đưa dữ liệu học sinh vào repo).
2. Đẩy mã nguồn:
   ```
   git init && git add . && git commit -m "SMART EXAM PRO 2.0"
   git branch -M main
   git remote add origin https://github.com/TEN-GITHUB/TEN-REPO.git
   git push -u origin main
   ```
3. Repo → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Repo → **Settings → Secrets and variables → Actions → tab Variables → New repository variable**, tạo 7 biến lấy từ bước 3.4:
   `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_SCHOOL_NAME` (tên trường).
5. Vào tab **Actions**, chạy workflow **Deploy to GitHub Pages** (hoặc push lại). Khi xong, web ở `https://TEN-GITHUB.github.io/TEN-REPO/`.

Chạy thử trên máy: `npm install`, sao chép `.env.example` thành `.env` và điền giá trị, rồi `npm run dev`.

## 6. Hướng dẫn quản trị viên

Thứ tự khuyến nghị: **Môn học** (bấm “Tạo môn THPT mặc định”) → **Giáo viên** → **Lớp học** (tạo lớp trước khi thêm học sinh) → **Học sinh** (thêm lẻ hoặc nhập Excel bằng file mẫu `templates/Mau_nhap_hoc_sinh.xlsx`).

- Học sinh đăng nhập bằng **mã học sinh** và mật khẩu; giáo viên bằng email.
- **Khóa/Mở khóa** tài khoản ở trang Giáo viên/Học sinh. Tài khoản bị khóa không đăng nhập và không truy cập được dữ liệu.
- Quên mật khẩu: giáo viên dùng “Quên mật khẩu” (gửi email). Với học sinh, ở bản Spark này cần xóa tài khoản trong Firebase Console (Authentication) rồi tạo lại bằng mã cũ, hoặc đổi mật khẩu trực tiếp trong Console.
- **Nhật ký & cấu hình**: xem 200 thao tác gần nhất.

## 7. Hướng dẫn giáo viên

1. **Ngân hàng câu hỏi**: thêm từng câu hoặc nhập Excel/CSV (mẫu `templates/Mau_ngan_hang_cau_hoi.xlsx`). Dạng: `mcq` (A–D), `tf` (đáp án 4 ký tự Đ/S, ví dụ `ĐSĐS`), `short` (nhiều đáp án cách nhau `|`), `essay`. Công thức viết trong `$...$`.
2. **Tạo đề thi**: điền thông tin, chọn lớp/khối, chọn câu thủ công hoặc **ma trận** (chủ đề, mức độ, dạng, số câu rồi bấm “Chọn”). Mỗi học sinh có thứ tự câu/phương án riêng, cố định khi vào lại.
3. Theo dõi tiến độ trực tiếp ở **Quản lý kỳ thi → tên kỳ thi**.
4. Sau giờ thi bấm **Chấm điểm / Chốt bài hết giờ**. Câu tự luận: bấm “Chấm tự luận”, nhập điểm và nhận xét.
5. **Báo cáo** để xem thống kê và **Xuất Excel**.

Thang điểm: điểm cuối quy về thang 10 theo trọng số các câu. Câu Đúng/Sai nhiều ý: đúng 1/2/3/4 ý được 10%/25%/50%/100% điểm câu (có thể sửa ở `TF_SCALE` trong `src/utils/grading.ts`). Trả lời ngắn so khớp không phân biệt hoa/thường, `,` coi như `.`.

## 8. Hướng dẫn học sinh

Đăng nhập bằng mã học sinh → **Kỳ thi của tôi** → **Vào phòng thi** khi đến giờ → **Bắt đầu làm bài**. Bài được tự lưu; nếu mất mạng đừng đóng trình duyệt. Dùng bảng số câu bên phải để chuyển câu, “Đánh dấu xem lại” để nhớ câu cần kiểm tra. Hết giờ hệ thống tự nộp. Điểm xem ở **Kết quả của tôi** nếu giáo viên cho phép.

## 9. Sao lưu và phục hồi

- Firestore → **Import/Export** cần gói Blaze. Với Spark: dùng chức năng **Xuất Excel** (điểm, ngân hàng câu hỏi) định kỳ và lưu ở nơi riêng tư của nhà trường (không đưa lên GitHub).
- Lưu `firestore.rules` và mã nguồn trên GitHub (không chứa dữ liệu học sinh).
- Nếu nâng lên Blaze: `gcloud firestore export gs://TEN-BUCKET/backup-NGAY` hằng tuần; phục hồi bằng `gcloud firestore import`.

## 10. Cấu trúc thư mục

`src/` (components, pages, layouts, services, contexts, utils, types) · `tests/` (kiểm thử đơn vị và luật bảo mật) · `templates/` (mẫu Excel) · `functions/` (ghi chú, chưa triển khai) · `firestore.rules` · `firestore.indexes.json` · `firebase.json` · `.github/workflows/deploy.yml`.

Lệnh: `npm run dev` · `npm test` · `npm run build` · `npm run test:rules` (cần Java và mạng để tải emulator).
