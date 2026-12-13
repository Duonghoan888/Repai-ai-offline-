# FixTrack — Repair Management v1.9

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


## Cập nhật v1.5 – Thợ sửa chữa và ý kiến khách hàng
- Bổ sung danh sách chọn tên thợ sửa chữa; có thể thêm tên mới ngay tại phiếu. Danh sách tên thợ được lưu riêng trên thiết bị.
- Bổ sung trường ý kiến khách hàng trong từng phiếu.
- Tên thợ và ý kiến khách hàng được lưu cùng phiếu, hiển thị trong chi tiết phiếu và nằm trong file sao lưu/khôi phục JSON.
- Các phiếu cũ vẫn mở bình thường; hai trường mới để trống nếu chưa có dữ liệu.


## FixTrack v1.6 – Ảnh linh kiện riêng
- Mỗi linh kiện có thể đính kèm một ảnh riêng, hiển thị dạng thumbnail nhỏ ở góc trên bên phải của thẻ linh kiện.
- Có thể chụp ảnh bằng camera hoặc chọn ảnh từ thư viện; ảnh được nén trước khi lưu.
- Có thể đổi ảnh hoặc xóa ảnh; ảnh hiển thị trong chi tiết phiếu và có thể tải xuống.
- Ảnh được lưu cùng dữ liệu linh kiện trong IndexedDB và đi kèm bản sao lưu JSON.
- Dữ liệu phiếu cũ và linh kiện cũ vẫn tương thích; trường ảnh để trống nếu chưa có ảnh.


## v1.8 — Danh mục linh kiện độc lập
- Thêm màn hình Danh mục linh kiện riêng, không nằm trong phiếu sửa chữa.
- Lưu tên, nhóm, mã/OEM, hãng tương thích, tình trạng mới/đã qua sử dụng, số lượng, giá tham khảo, địa chỉ mua, ảnh và ghi chú.
- Tìm kiếm, chỉnh sửa và xóa linh kiện.
- Phiếu sửa chữa mới không còn hiển thị danh sách chi tiết linh kiện dài dòng. Dữ liệu linh kiện cũ đã gắn trong các phiếu cũ vẫn được giữ trong hồ sơ cũ.
- Sao lưu/khôi phục bao gồm cả danh mục linh kiện.
- Nâng IndexedDB lên phiên bản 2 và tạo kho `partsCatalog`; dữ liệu phiếu cũ được giữ nguyên.


## v1.8 — Ảnh và video theo từng linh kiện
- Bỏ thuộc tính ép mở camera để Android có thể chọn ảnh từ thư viện hoặc camera.
- Mỗi linh kiện trong phiếu có thể thêm ảnh riêng và video riêng.
- Xem trước video, xem lại trong chi tiết phiếu và tải video về.
- Ảnh/video được lưu trong dữ liệu phiếu và nằm trong file sao lưu JSON.
- Giới hạn video 25 MB mỗi tệp; ảnh tối đa 15 MB trước khi nén.


## Cập nhật v1.9 — Sao lưu và khôi phục an toàn
- Xuất JSON phiên bản 4, gồm phiếu sửa chữa, danh mục linh kiện, kỹ thuật viên và số lượng kiểm tra.
- Kiểm tra file JSON, mã phiếu/mã linh kiện và mã trùng trước khi ghi dữ liệu.
- Hỗ trợ file sao lưu cũ phiên bản 2/3 (nếu đúng cấu trúc REPAIR_AI_OFFLINE).
- Khôi phục phiếu và danh mục trong một giao dịch IndexedDB read-write; nếu giao dịch lỗi, IndexedDB tự hủy thay đổi thay vì xóa dở dữ liệu.
- Hiển thị tên file, ngày sao lưu và số lượng dữ liệu trước khi xác nhận khôi phục.
- Đọc lại dữ liệu sau khôi phục để đối chiếu số lượng.
- Thông báo lỗi cụ thể hơn; không còn xóa từng phiếu bằng nhiều giao dịch riêng lẻ.

**Lưu ý:** Sao lưu vẫn là file cục bộ do người dùng tải xuống. Sau khi xuất, hãy kiểm tra thư mục Tải xuống và giữ ít nhất hai bản sao ở hai nơi khác nhau. Phiên bản này chưa được kiểm thử trực tiếp trên thiết bị Android của người dùng; cần thử bằng bản sao lưu phụ trước khi khôi phục dữ liệu quan trọng.
