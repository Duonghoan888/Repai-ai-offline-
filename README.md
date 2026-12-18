# FixTrack — Repair Management v0.5

## Tính năng
- Tạo phiếu: ảnh bảng mạch, khách hàng, điện thoại, địa chỉ nhà khách hàng, địa chỉ nơi sửa chữa, thiết bị, lỗi, ngày nhận, hẹn trả, thời gian sửa, ưu tiên, trạng thái, giá, đã thu, ghi chú.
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


## Cập nhật 0.3
- Bổ sung hai trường địa chỉ: địa chỉ nhà khách hàng và địa chỉ nơi cần sửa chữa.
- Tìm kiếm phiếu theo cả hai địa chỉ.
- Phiếu cũ không bị xóa; hai trường địa chỉ để trống cho đến khi người dùng bổ sung khi chỉnh sửa phiếu.


## Phiếu sửa chữa v0.5
- Khách hàng: tên, số điện thoại, địa chỉ nhà và địa chỉ sửa chữa.
- Thiết bị: loại thiết bị, hãng sản xuất, model.
- Tiếp nhận: tình trạng ban đầu, ngày nhận, ngày trả dự kiến, mức ưu tiên.
- Xử lý: chi tiết sửa chữa, tổng chi phí, đã thu, thời hạn bảo hành (tháng).
- Dữ liệu tiếp tục dùng IndexedDB cùng tên cơ sở dữ liệu `repair-ai-local` để tương thích với dữ liệu bản trước trên cùng trình duyệt/thiết bị.


Media update v0.5: attach multiple videos and audio files to a repair ticket, preview/play them, and download each file. Video/audio file limit: 25 MB per file. Media is stored locally in IndexedDB with the ticket and included in JSON backup.


## Media attachments (v0.5)
- Attach multiple videos and audio recordings to each repair ticket.
- Preview/play video and audio in the ticket form and ticket details.
- Download each image, video, or audio attachment from ticket details.
- Video/audio files are stored locally with the ticket and included in JSON backup/restore.
- Limit: 25 MB per video/audio file. Large media may use substantial phone storage; export backups regularly.


## Brand identity
- Product name: FixTrack
- Descriptor: Repair Management
- Tagline: Track Every Repair. Manage Every Detail.
- Primary colors: Deep Navy (#10243B), Track Blue (#1677D2), Service Teal (#12B8B0).


## Quản lý linh kiện (v1.2)
- Mỗi phiếu có thể ghi nhiều linh kiện: tên, mã, số lượng, đơn giá và ghi chú.
- Thành tiền từng dòng và tổng tiền linh kiện được tính tự động.
- Chi phí linh kiện được theo dõi riêng, KHÔNG tự cộng vào Tổng chi phí sửa chữa hoặc công nợ khách hàng.
- Dữ liệu linh kiện được lưu cùng phiếu và có trong bản sao lưu JSON.


## Quản lý linh kiện v1.2
- Bổ sung tình trạng linh kiện: mới hoặc đã qua sử dụng.
- Bổ sung địa chỉ mua linh kiện cho từng dòng linh kiện.
- Thông tin được lưu riêng theo từng phiếu; tổng tiền linh kiện vẫn không cộng vào tổng chi phí sửa chữa.


## FixTrack v1.3 – Danh mục chọn sẵn
- Loại thiết bị và hãng sản xuất được chọn từ danh sách thả xuống.
- Có lựa chọn Khác.
- Giá trị thiết bị/hãng tùy chỉnh đã lưu từ các phiếu cũ vẫn được giữ khi mở phiếu.


## FixTrack v1.4 – Thời gian sửa dự kiến
- Chuyển thời gian sửa thành danh sách chọn sẵn: 30 phút, 1–12 giờ và 1–7 ngày.
- Giá trị vẫn được lưu theo giờ để tương thích với dữ liệu phiếu cũ.
- Thời gian tùy chỉnh đã lưu trước đây vẫn được giữ khi mở phiếu.


## FixTrack v1.5 – Định vị khách hàng
- Lấy tọa độ GPS khi người dùng chủ động bấm nút và cấp quyền vị trí cho trình duyệt.
- Chọn điểm trực tiếp trên bản đồ OpenStreetMap (cần Internet), hoặc nhập vĩ độ/kinh độ thủ công.
- Lưu tọa độ cùng từng phiếu sửa chữa; phiếu cũ không có tọa độ vẫn mở bình thường.
- Chi tiết phiếu có liên kết mở Google Maps và chỉ đường.
- Tọa độ nằm trong dữ liệu phiếu nên tự đi theo file JSON khi xuất/khôi phục.
- Cập nhật cache PWA để trình duyệt tải phiên bản mới.


## FixTrack v1.6 – Chia sẻ phiếu qua Zalo
- Bổ sung nút Chia sẻ Zalo trong màn hình chi tiết từng phiếu.
- Dùng bảng chia sẻ hệ thống trên điện thoại; chọn Zalo để gửi nội dung phiếu.
- Nội dung chia sẻ gồm thông tin khách hàng, thiết bị, tình trạng, lịch hẹn, chi phí, bảo hành và liên kết Google Maps nếu có tọa độ.
- Nếu thiết bị không hỗ trợ chia sẻ, ứng dụng thử sao chép nội dung để người dùng dán vào Zalo.
- Không tự động gửi tin nhắn; người dùng xem lại và chủ động bấm gửi trong Zalo.


## FixTrack v1.7 — Xuất PDF
- Trong chi tiết từng phiếu, chọn **Xuất PDF**.
- Trình duyệt mở trang in; chọn **Lưu dưới dạng PDF / Save as PDF** để lưu phiếu thành tệp PDF.
- Bản PDF gồm thông tin khách hàng, thiết bị, lỗi, sửa chữa, chi phí, thanh toán, bảo hành, linh kiện và liên kết bản đồ (nếu có).
- Trên Android, nếu không thấy cửa sổ in, hãy cho phép cửa sổ bật lên (pop-up) cho trang GitHub Pages rồi thử lại.


## FixTrack v1.7.1 — Hiển thị nút Xuất PDF trên điện thoại
- Sắp xếp các nút trong chi tiết phiếu thành lưới 2 cột để nút Xuất PDF không bị ép hẹp hoặc khuất trên màn hình nhỏ.
- Giữ nguyên dữ liệu IndexedDB và các chức năng chia sẻ Zalo, định vị khách hàng.
- Sau khi thay tệp trên GitHub Pages, đóng hẳn PWA rồi mở lại để Service Worker tải phiên bản mới.


## FixTrack v1.7.2 – Sửa xuất PDF trên Android
- Không mở cửa sổ bật lên mới; tạo vùng in ẩn trong trang hiện tại để giảm lỗi bị trình duyệt/PWA chặn popup.
- Khi bấm Xuất PDF, chọn “Lưu dưới dạng PDF” trong màn hình in Android.
- Sau khi cập nhật, tải lại ứng dụng để Service Worker nhận cache mới.


## FixTrack v1.7.3 – Làm lại chức năng xuất PDF
- Bỏ popup `about:blank` và iframe in ẩn.
- Dùng nội dung phiếu được dựng trực tiếp trong trang hiện tại và gọi hộp thoại in của trình duyệt ngay từ thao tác chạm.
- Trên Android, trong màn hình in chọn **Lưu dưới dạng PDF / Save as PDF**.
- Không thay đổi cấu trúc IndexedDB hoặc dữ liệu phiếu.
- Cache PWA được nâng lên `fixtrack-v1.7.3-main-print-1`.
