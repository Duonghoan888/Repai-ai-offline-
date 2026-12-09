# REPAIR AI Offline MVP 0.1

## Tính năng
- Tạo phiếu: ảnh bảng mạch, khách hàng, điện thoại, thiết bị, lỗi, ngày nhận, hẹn trả, thời gian sửa, ưu tiên, trạng thái, giá, đã thu, ghi chú.
- Lưu dữ liệu và ảnh trong IndexedDB trên thiết bị.
- Tự ưu tiên phiếu quá hạn, trạng thái đang xử lý, mức gấp/cao và ngày hẹn.
- Tìm kiếm, lọc, xem chi tiết, sửa và xóa phiếu.
- Báo cáo tổng giá sửa, đã thu, còn phải thu và danh sách công nợ.
- Xuất/khôi phục file JSON có kèm ảnh.
- PWA cache giao diện để mở lại offline sau lần cài đầu tiên.

## Chạy thử
1. Giải nén ZIP.
2. Trong thư mục chạy `python -m http.server 8000`.
3. Mở `http://localhost:8000`.

## Cài lên điện thoại
Đưa thư mục lên hosting HTTPS tĩnh (GitHub Pages, Netlify, Cloudflare Pages). Hosting chỉ phân phối file ứng dụng, không nhận dữ liệu phiếu. Mở URL bằng Chrome/Safari, chọn Add to Home Screen. Mở app khi có mạng một lần để cache tệp; sau đó bật chế độ máy bay và thử.

## Lưu ý dữ liệu
Dữ liệu phiếu và ảnh lưu trong IndexedDB của trình duyệt trên từng điện thoại. Không có tài khoản, máy chủ dữ liệu, đồng bộ hoặc gửi dữ liệu lên cloud. File sao lưu do người dùng tự xuất và lưu. Gỡ ứng dụng, xóa dữ liệu trình duyệt hoặc mất thiết bị có thể làm mất dữ liệu chưa sao lưu. PWA không bảo đảm lưu trữ bền vững như ứng dụng native; nên sao lưu thường xuyên.

## Giới hạn
Đây là MVP thử nghiệm, chưa có AI nhận diện ảnh bảng mạch. Tự sắp xếp là thuật toán nội bộ, không phải mô hình AI. Chưa có thông báo nền. Chưa phải app native phát hành trên Google Play/App Store. Cần kiểm thử trên thiết bị thật trước khi lưu dữ liệu khách hàng quan trọng.

## Nâng cấp native
Flutter + SQLite (Drift), lưu ảnh trong thư mục riêng ứng dụng, khóa PIN/biometric, sao lưu/khôi phục và thông báo cục bộ.
