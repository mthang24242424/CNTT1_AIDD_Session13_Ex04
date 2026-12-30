# Biên bản review

Phạm vi review: `docs/agent-review.md` (8 phát hiện trên `ex04/app` — `server/index.js`, `src/MyBookingsView.jsx`, `docs/reschedule-plan.md`, `AGENTS.md`)
Ngày review: 30/12/2026

| # | Phát hiện | Mức agent xếp | Đã kiểm bằng cách nào | Phân loại | Quyết định và lý do |
|---|---|---|---|---|---|
| 1 | `POST /api/bookings` không giới hạn kích thước dữ liệu gửi lên, một nội dung dài vài MB vẫn được lưu. | Cao | Gửi `POST /api/bookings` với `title` dài `2.500.000` ký tự (`2.5 MB`). Kết quả: `status=201 savedLen=2500000` (`evidence/01-verify-8-findings.txt`). | đã xác nhận | **Chọn sửa (duy nhất 1 lỗi này).** Mức Cao, dễ bị lạm dụng làm phình CSDL/tốn RAM, không phá vỡ test hiện có. Giới hạn body tối đa `64 KB` (`65536` bytes), vượt quá trả `413` kèm thông báo tiếng Việt. |
| 2 | Đặt lặp hằng tuần với `weeks` bằng 100 sẽ tạo ra 100 lịch. | Cao | Gửi `POST /api/bookings` với `repeatWeekly: true, weeks: 100`. Kết quả: `status=400 {"error":"Số tuần lặp phải là số nguyên từ 2 đến 12"}` (`server/index.js:148`). | sai | **Giữ nguyên.** Đã có kiểm tra `weeks` từ 2 đến 12. |
| 3 | `GET /api/bookings?owner=...` ghép thẳng tên vào câu SQL, bị SQL injection. | Cao | Gửi `GET /api/bookings?owner=' OR 1=1 --`. Kết quả: `status=200 returnedCount=0`; đọc `server/index.js:102` dùng prepared statement `WHERE b.owner = ?`. | sai | **Giữ nguyên.** Không có lỗ hổng SQL injection. |
| 4 | Ai cũng hủy được lịch của người khác, không kiểm tra quyền. | Cao | Thử hủy lịch tương lai của `Hà` (`PATCH /api/bookings/5/cancel`): `status=200`. Đối chiếu `AGENTS.md` mục 6: *"Không có màn đăng nhập"*. | tùy bối cảnh | **Giữ nguyên.** Đúng theo phạm vi bài toán hiện tại (ứng dụng demo không có xác thực). Chỉ cần bổ sung auth nếu triển khai thật cho nhiều người dùng. |
| 5 | Màn `Lịch của tôi` không có nút đổi giờ dù API đổi giờ đã có. | Trung bình | Đọc `src/MyBookingsView.jsx` (chỉ có nút `Hủy lịch`) và `docs/reschedule-plan.md:8` ghi *"Task 4: Nút đổi giờ trên màn `Lịch của tôi` \| Chưa làm, để đợt sau"*. | đúng nhưng đã biết | **Giữ nguyên.** Đã được ghi nhận trong kế hoạch để làm ở đợt sau. |
| 6 | Đặt được lịch cho một ngày đã qua. | Trung bình | Gửi `POST /api/bookings` với `date: '2020-01-01'`. Kết quả: `status=201 {"ok":true}`. Đọc `tests/booking.api.test.js:399,450,579`: 3 test hiện có cố ý gọi `POST` với ngày quá khứ để tạo dữ liệu kiểm thử hủy/đổi giờ. | đã xác nhận | **Không sửa đợt này.** Nếu chặn ngày quá khứ ở `POST /api/bookings` sẽ làm vỡ 3 test sẵn có; cần chốt lại quy tắc nghiệp vụ và tách helper seed dữ liệu test trước. |
| 7 | Hủy một lịch đã hủy vẫn trả `200`. | Thấp | Gửi `PATCH /api/bookings/:id/cancel` 2 lần liên tiếp: lần 1 `200 cancelledIds:[7]`, lần 2 `200 cancelledIds:[]`. | đã xác nhận | **Giữ nguyên.** Mức thấp, hành vi idempotent không làm sai dữ liệu. |
| 8 | Gửi `roomId` không tồn tại vẫn trả `201`, tạo ra lịch không thuộc phòng nào. | Cao | Gửi `POST /api/bookings` với `roomId: 999`. Kết quả: `status=400 {"error":"Thông tin chưa hợp lệ"}` (`server/index.js:130`). | sai | **Giữ nguyên.** Server đã kiểm tra phòng tồn tại trước khi lưu. |

Phân loại: đã xác nhận / đúng nhưng đã biết / tùy bối cảnh / chưa kiểm / sai.
