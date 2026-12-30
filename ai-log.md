# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | `Đọc docs/agent-review.md, AGENTS.md, docs/reschedule-plan.md, server/index.js và src/MyBookingsView.jsx. Viết script kiểm chứng thực tế cả 8 phát hiện (không sửa code) và lưu kết quả vào evidence/01-verify-8-findings.txt.` | Chạy script kiểm thực tế 8 mục: #1 (`201`, lưu `2.5 MB`), #2 (`400`), #3 (`200`, `0` dòng), #4 (`200` — đúng theo `AGENTS.md` không đăng nhập), #5 (đã ghi đợt sau ở `docs/reschedule-plan.md`), #6 (`201` với `2020-01-01`), #7 (`200`, `cancelledIds: []`), #8 (`400`). | Đọc trực tiếp từng dòng `evidence/01-verify-8-findings.txt`, đối chiếu `server/index.js` và `tests/booking.api.test.js`. |
| 2 | `Lập docs/reviews/review-report.md theo templates/review-report.md cho đủ 8 phát hiện. Chọn duy nhất phát hiện #1 để sửa: viết test đỏ trước, commit, rồi sửa đúng lỗi đó không chạm mục khác.` | Lập `docs/reviews/review-report.md`, tạo `tests/payload-limit.test.js` (`201 !== 413`, commit `a833d54`), sau đó sửa `server/index.js` (+12/-2 dòng, `28/28 pass`, lưu `evidence/03-green-fix-and-diff.txt`). | Kiểm `git diff --stat` chỉ sửa duy nhất `server/index.js` (`14 ++++++++++++--`), các mục #2–#8 giữ nguyên. |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Lần chạy script kiểm chứng đầu tiên bằng `node --input-type=module -e` bị PowerShell cắt dấu ngoặc kép gây `SyntaxError: Invalid regular expression flags`.
- Phát hiện bằng cách nào: Terminal báo lỗi cú pháp trước khi gửi được request.
- Đã xử lý và kiểm lại ra sao: Chuyển sang pipe script qua stdin (`$verifyScript | node --input-type=module`) -> chạy sạch `EXIT_CODE=0`, lưu đủ 8 dòng kết quả thực tế tại `evidence/01-verify-8-findings.txt`.
