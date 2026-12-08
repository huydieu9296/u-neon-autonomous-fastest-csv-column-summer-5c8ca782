# NOTE — Fastest CSV Column Summer (u-neon-autonomous-fastest-csv-column-summer-5c8ca782)

## Trạng thái: BẢN NHÁP ĐÃ BUILD + KIỂM CHỨNG XONG — CHƯA NỘP, CHƯA TRẢ PHÍ, CHƯA TẠO REPO

- Builder session (subagent) id: `afc3543c-a721-4bb2-82dc-4a59c0a569d0`
- Entry duy nhất: `main.ts` (1.905 bytes) tại thư mục này — mọi dòng code viết trong session builder này.
- Không bị cờ kiểm tra an toàn nào chặn ở bất kỳ bước nào (không chạy `makefun init`/`record`/`bundle`/`submit` trong session này theo đúng yêu cầu).

## Kèo / luật đã đọc từ kit
- Entry là `main.ts` (Node 22), KHÔNG dùng stdin/stdout: đọc file duy nhất trong `/input/<id>.in`, ghi `/output/<id>.out`.
- Output: mỗi cột 1 dòng `tên_cột + " " + tổng`, đúng thứ tự header, LF cuối mỗi dòng, byte-exact.
- Input: ASCII, tối đa 64 MiB (hidden lớn nhất ~500 KB, rộng nhất 300 cột); LF/CRLF trộn lẫn; dòng cuối có thể không có newline; header-only thì tổng = 0; số nguyên chính xác trong JS number (tổng |.| ≤ 2^53−1).
- Blind rounds: trang kèo không hiện leaderboard/bài top nào → KHÔNG có top để học (ghi rõ theo luật Huy 05/12); build theo brief + ví dụ trong kit.
- Phí vào $0.40; giải $4.60 (nhất $2.10 / nhì $1.47 / ba $1.03); hạn Tue 08/12/2026 20:00 UTC = 03:00 VN Wed 09/12/2026.

## Cách làm (tối ưu tốc độ)
- Một lần `readFileSync`, một vòng lặp duy nhất trên Buffer: chữ số cộng dồn inline (`val*10 + b-48`), `,`/`\n` commit field, `\r` bỏ qua, dòng cuối không newline vẫn commit; `Float64Array` cho tổng; output build xong ghi một lần bằng `writeFileSync`. Không `split`, không BigInt, không readline, không ghi từng dòng.

## Kết quả kiểm chứng (session này, Node local v24.22.1; grader dùng Node 22.23.4 — code chỉ dùng type syntax erasable nên chạy được type-stripping)
- Kit examples ex1–ex4: PASS byte-exact so với reference (4/4).
- Test tự sinh: header-only CRLF, header-only không newline, 1 cột 3.000 dòng không newline cuối, CRLF trộn 600 dòng, số 16 chữ số sát ±2^53, tên cột lạ (`007`, `a.b`, `A-B`, `_x`, phân biệt hoa/thường), 300 cột CRLF: PASS hết.
- Determinism: chạy ex4 2 lần, output giống hệt byte.
- Stress ~64 MiB: input 60,7 MiB (2 cột, 4,9M dòng) — PASS byte-exact, 712,7 ms tổng (gồm node start).
- Tốc độ ex4 (500 KB, 60 cột, 1.500 dòng): parse+build trong process chỉ 3,5 ms/lần; own work so với null-entry `.ts` (apples-to-apples, vì grader cũng trừ null `.ts`) ≈ 23,5 ms (min-min, 10 lần chạy) — dưới ngưỡng ~50 ms kit gợi ý. (So với null `.mjs` rỗng thì ~66 ms, nhưng phần chênh là type-strip + import `fs` mà null `.ts` của grader cũng phải trả nên sẽ triệt tiêu khi chấm.)
- Tổng: 13/13 test pass + 1 stress 60,7 MiB pass.

## Điểm yếu còn lại
- Node start-up chiếm phần lớn thời gian mỗi run (không tránh được; grader trừ null control nên không quyết định hạng, nhưng qualifying trial tính wall-clock thì vẫn tính).
- Chưa chạy `grade-local` (cần Docker image của grader; phiên chính có thể chạy để xác nhận trên grader image trước khi nộp).
- Chưa test trên đúng Node 22.23.4 (máy local chỉ có Node v24.22.1); code không dùng API nào riêng của Node 24 nên rủi ro thấp.

## Còn thiếu cho phiên chính (làm sau khi Huy duyệt phí $0.40)
1. `makefun init` trong thư mục scratch TRỐNG, copy `.git` + `.makefun` vào repo entry (chỉ gồm `main.ts` + LICENSE do init tạo — KHÔNG commit `kit.zip` (9 MB) và thư mục kit đã giải nén, repo giới hạn 1 MiB).
2. Tạo GitHub repo public, commit, push.
3. Bundle session builder này: session id `afc3543c-a721-4bb2-82dc-4a59c0a569d0` (kèm parent session), gắn muse usage rows, `--no-discover`/`--no-family` nếu cần.
4. `makefun check`, rồi trả phí $0.40 (cần Huy duyệt) và `submit --bundle --repo-url --commit --keypair --competition u-neon-autonomous-fastest-csv-column-summer-5c8ca782`.
5. Xác nhận submission id + dev grade trên 4 examples.
