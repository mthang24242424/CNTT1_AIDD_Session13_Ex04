# S13 Bài 04 - Tám phát hiện, không phải cái nào cũng đúng

## 1. Tóm tắt biên bản review

Biên bản đầy đủ theo mẫu đặt tại [`docs/reviews/review-report.md`](docs/reviews/review-report.md), kèm log kiểm chứng thực tế cho cả 8 phát hiện tại [`evidence/01-verify-8-findings.txt`](evidence/01-verify-8-findings.txt).

| Phân loại | Số lượng | Các phát hiện |
|---|---|---|
| `đã xác nhận` | 3 | **#1** (không giới hạn kích thước body — 2.5 MB vẫn `201`), **#6** (đặt được ngày quá khứ `2020-01-01`), **#7** (hủy 2 lần vẫn `200`, `cancelledIds: []`) |
| `sai` | 3 | **#2** (`weeks=100` đã trả `400`), **#3** (`?owner=` dùng prepared statement `?`, không SQLi), **#8** (`roomId=999` đã trả `400`) |
| `đúng nhưng đã biết` | 1 | **#5** (nút `Đổi giờ` trên UI đã ghi *"Chưa làm, để đợt sau"* ở `docs/reschedule-plan.md:8`) |
| `tùy bối cảnh` | 1 | **#4** (chưa kiểm tra quyền khi hủy lịch vì `AGENTS.md` mục 6 ghi rõ *"Không có màn đăng nhập"*) |
| `chưa kiểm` | 0 | — |

## 2. Một lỗi đã xác nhận chọn sửa & lý do

- **Chọn phát hiện #1:** `POST /api/bookings` không giới hạn kích thước dữ liệu gửi lên (thử gửi `title` dài `2.5 MB` vẫn trả `201` và lưu nguyên `2.500.000` ký tự vào SQLite).
- **Lý do ưu tiên nhất:** Mức độ **Cao** (nguy cơ tràn RAM/phình CSDL), không mâu thuẫn `AGENTS.md` và **không làm vỡ bộ test sẵn có** (khác với #6: 3 test trong `tests/booking.api.test.js:399,450,579` cố ý gọi `POST` với ngày quá khứ để tạo dữ liệu test hủy/đổi giờ; khác với #7: mức Thấp, hành vi idempotent).

## 3. Kiểm chứng sửa đúng phạm vi (`git diff --stat`)

- **Test đỏ trước khi sửa (`a833d54`, [`evidence/02-red-fix-test.txt`](evidence/02-red-fix-test.txt)):** `tests/payload-limit.test.js` trượt với `201 !== 413`.
- **Sửa tối thiểu (`server/index.js`, [`evidence/03-green-fix-and-diff.txt`](evidence/03-green-fix-and-diff.txt)):** thêm `MAX_BOOKING_BODY_BYTES = 64 * 1024`, trả `413` tiếng Việt khi vượt quá `64 KB`.
  ```text
   server/index.js | 14 ++++++++++++--
   1 file changed, 12 insertions(+), 2 deletions(-)
  ```
- **Kết quả sau sửa:** `tests 28, pass 28, fail 0`. Cả 7 phát hiện còn lại giữ nguyên không chạm vào.
