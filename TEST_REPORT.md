# TEST_REPORT – SMART EXAM PRO 2.0 (bản phần lõi, chạy GitHub Pages + Firebase Spark)

Ngày lập: 06/12/2026. Môi trường kiểm thử: sandbox Linux, Node 22. **Không có kết nối tới Firebase thật và không tải được Firestore Emulator**, nên chưa có kiểm thử đầu-cuối.

## 1. Đã chạy và ĐẠT

| Kiểm thử | Công cụ | Kết quả |
|---|---|---|
| Kiểm tra kiểu TypeScript toàn dự án (`tsc --noEmit`) | tsc | Đạt, 0 lỗi |
| Build sản xuất (`vite build`) | vite | Đạt |
| Chấm trắc nghiệm đúng/sai/bỏ trống | vitest | Đạt |
| Chấm Đúng/Sai nhiều ý theo thang 0 – 0,1 – 0,25 – 0,5 – 1 | vitest | Đạt |
| Chấm trả lời ngắn (chuẩn hóa hoa/thường, dấu phẩy, khoảng trắng) | vitest | Đạt |
| Tự luận chờ chấm, giới hạn điểm tối đa/tối thiểu | vitest | Đạt |
| Tổng hợp điểm thang 10, đề rỗng không lỗi chia 0 | vitest | Đạt |
| Trộn câu/phương án ổn định theo học sinh, là hoán vị hợp lệ | vitest | Đạt |
| Tạo đề theo ma trận (đủ câu, không trùng, báo thiếu câu) | vitest | Đạt |
| Đọc/ghi CSV (ngoặc kép, xuống dòng, dấu phẩy) | vitest | Đạt |
| Xuất Excel: tiêu đề, thông tin kỳ thi, dữ liệu; đọc lại file | vitest | Đạt |

Tổng: 14 kiểm thử đơn vị đạt / 0 không đạt (lệnh `npm test`).

## 2. Đã viết nhưng CHƯA chạy

`tests/rules/firestore.rules.test.ts` (lệnh `npm run test:rules`) kiểm tra Security Rules: chưa đăng nhập, tự nâng quyền, đọc dữ liệu học sinh khác, tài khoản bị khóa, đọc đáp án, đọc đề khi chưa mở/sai lớp, giáo viên đọc đề của giáo viên khác, tạo bài thi đúng quy ước, vào thi khi chưa mở, vượt số lần thi, nộp rồi không sửa, sửa bài người khác, đổi `startedAt`, ghi sau hạn, ghi điểm trái phép, xem điểm khi chưa cho phép.

Lý do chưa chạy: sandbox không tải được file emulator từ `storage.googleapis.com`. **Luật bảo mật `firestore.rules` vì thế chưa được kiểm chứng bằng máy và có thể còn lỗi cú pháp hoặc logic.** Bắt buộc chạy `npm run test:rules` (và sửa nếu cần) trước khi dùng thật.

## 3. Chưa kiểm thử

- Đăng ký/đăng nhập thật, quên mật khẩu, tạo tài khoản qua giao diện (cần Firebase thật).
- Toàn bộ luồng giao diện: tạo lớp, nhập học sinh/câu hỏi từ file thật, tạo đề, phòng thi, nộp bài, chấm điểm, báo cáo.
- Tình huống nhiều học sinh thi đồng thời; mất kết nối rồi nối lại; tự nộp khi hết giờ.
- Trình duyệt Chrome, Edge và điện thoại.
- Truy cập trái phép ở mức giao diện (route guard chỉ kiểm tra bằng đọc mã).
- Hiệu năng với số lượng học sinh lớn.

## 4. Lỗi/giới hạn đã biết

1. Chấm điểm không tự động ngay khi nộp: phụ thuộc giáo viên bấm “Chấm điểm” (Spark không có Functions).
2. Học sinh nộp quá hạn 30 giây hoặc nộp từ hàng đợi ngoại tuyến sau khi hết hạn sẽ bị luật từ chối; giáo viên chốt bằng dữ liệu đã lưu trước đó (có thể thiếu phần trả lời cuối).
3. Ngoại tuyến: thời gian còn lại dựa vào độ lệch giờ máy chủ đo lúc vào phòng; đổi giờ thiết bị giữa chừng có thể làm đồng hồ hiển thị lệch, nhưng giới hạn nộp vẫn do máy chủ kiểm.
4. Giáo viên đọc được danh sách học sinh toàn trường; chưa giới hạn theo lớp được phân công.
5. Chưa có: AI, ảnh tải lên (chỉ URL), bảng/biểu đồ dạng riêng (dùng ảnh URL), xếp hạng, đặt lại mật khẩu học sinh bởi admin, sao chép đề, cấu hình toàn hệ thống ngoài từng kỳ thi.
6. Nhiều mã đề được thực hiện bằng trộn riêng cho từng học sinh, chưa có mã đề đánh số in ra.
7. Bản build có một chunk JS lớn (~2 MB, ~566 KB nén) do KaTeX và ExcelJS; chấp nhận được nhưng nên tách mã ở lần sau.
8. Khóa tài khoản chỉ có hiệu lực ở phía luật khi người dùng thực hiện thao tác truy cập dữ liệu (phiên đăng nhập Firebase Auth vẫn còn).
