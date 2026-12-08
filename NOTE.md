# NOTE — Fastest CSV Column Summer (u-neon-autonomous-fastest-csv-column-summer-5c8ca782)

## Trạng thái: BẢN VIẾT LẠI TRONG SESSION GHI HÌNH MỚI — ĐÃ KIỂM CHỨNG XONG, CHƯA NỘP, CHƯA TRẢ PHÍ, CHƯA TẠO REPO

- Builder session (subagent) id: `4b37b0dc-e8ad-4d37-a3c5-54b92e02f5dd` (session builder cũ `afc3543c-a721-4bb2-82dc-4a59c0a569d0` bị check `thinking_revised` từ chối vì main.ts chỉ viết trong 1 message duy nhất).
- Entry duy nhất: `main.ts` (3.536 bytes) tại thư mục này — viết lại hoàn toàn trong session này bằng 3 lần ghi/sửa riêng biệt: pass 1 viết toàn bộ implementation (2.222 bytes), pass 2 cải tiến vòng lặp chính (digit-run + bỏ qua commit 0), pass 3 sửa đường dẫn input/output đọc qua env var (xem dưới).
- `makefun init` ĐÃ CHẠY trong session này tại scratch trống `~/workspace/makefun/init-scratch-csv2/` bằng CLI kit level 152 — thành công, tạo `.git` + `.makefun` + `LICENSE`. KHÔNG bị cờ an toàn nào chặn ở bước init; output chỉ có note kit level 152 vs make.fun level 155 và gợi ý tải lại kit — KHÔNG tải lại theo đúng yêu cầu task.
- Phát hiện quan trọng trong session này: bản cũ hardcode `/input`/`/output` nên `grade-local --driver process` chấm 0/4 (driver này mount case vào thư mục tạm trên host và chỉ báo qua env var). Bản viết lại đọc `MAKEFUN_INPUT_DIR ?? "/input"` và `MAKEFUN_OUTPUT_DIR ?? "/output"` — đúng pattern house entries dùng — nên grade-local đạt 100/100 mà vẫn chạy đúng trong container docker của grader thật.

## Kèo / luật đã đọc từ kit
- Entry là `main.ts` (Node 22), KHÔNG dùng stdin/stdout: đọc file duy nhất trong `/input/<id>.in`, ghi `/output/<id>.out`.
- Output: mỗi cột 1 dòng `tên_cột + " " + tổng`, đúng thứ tự header, LF cuối mỗi dòng, byte-exact.
- Input: ASCII, tối đa 64 MiB (hidden lớn nhất ~500 KB, rộng nhất 300 cột); LF/CRLF trộn lẫn; dòng cuối có thể không có newline; header-only thì tổng = 0; số nguyên chính xác trong JS number (tổng |.| ≤ 2^53−1).
- Blind rounds: trang kèo không hiện leaderboard/bài top nào → KHÔNG có top để học (ghi rõ theo luật Huy 05/12); build theo brief + ví dụ trong kit.
- Phí vào $0.40; giải $4.60 (nhất $2.10 / nhì $1.47 / ba $1.03); hạn Tue 08/12/2026 20:00 UTC = 03:00 VN Wed 09/12/2026.

## Cách làm (tối ưu tốc độ)
- Một lần `readFileSync`, một vòng lặp duy nhất trên Buffer: chữ số tiêu thụ cả run một lúc (`while` trong, 1 lần check range/chữ số thay vì cả chuỗi branch ngoài mỗi chữ số), `,`/`\n` commit field, `\r` bỏ qua, dòng cuối không newline vẫn commit; field có giá trị 0 thì bỏ qua lần ghi vào `Float64Array` (cộng 0 không đổi gì, kể cả `-0`); `Float64Array` cho tổng; output build xong ghi một lần bằng `writeFileSync`. Không `split`, không BigInt, không readline, không ghi từng dòng. Thư mục input/output đọc qua `MAKEFUN_INPUT_DIR`/`MAKEFUN_OUTPUT_DIR` với fallback `/input`/`/output`.

## Kết quả kiểm chứng (session viết lại này, Node local v24.22.1; grader dùng Node 22.23.4 — code chỉ dùng type syntax erasable nên chạy được type-stripping)
- Kit examples ex1–ex4: PASS byte-exact so với reference (4/4).
- `grade-local --kit . --bot <entry> --driver process --worktree`: **4/4 passed, 100/100 điểm** (result_sha256 `bf2b78438b8bc99bc16613d3fedc67783369204e1c3d60fdc257d9fa9d825cee`). Lưu ý: lần chạy đầu KHÔNG có `--worktree` (chấm commit cũ) và bản hardcode `/input` đều 0/4 — đã sửa bằng env var + `--worktree`. Docker không có trên máy này nên chưa chạy được `--driver docker`; phiên chính có thể chạy để xác nhận trên image grader.
- Test tự sinh (11 case): header-only CRLF, header-only không newline, 1 cột 3.000 dòng không newline cuối, CRLF trộn 600 dòng, số 16 chữ số sát ±2^53, tên cột lạ (`007`, `a.b`, `A-B`, `_x`, phân biệt hoa/thường), 300 cột CRLF, file kết thúc chỉ bằng CR, field `-0` + field rỗng, 1x1 không newline, toàn số 0 CRLF: PASS hết (11/11).
- Determinism: chạy ex4 2 lần + stress 2 lần, output giống hệt byte.
- Stress 59,7 MiB (2 cột, 4,9M dòng): PASS byte-exact, **448 ms** tổng (gồm node start) — nhanh hơn bản cũ (712,7 ms với 60,7 MiB). Stress 69 MiB (số 6 chữ số): 859–897 ms, byte-exact.
- Tốc độ ex4 (500 KB, 60 cột, 1.500 dòng): entry min 213 ms / null `.ts` min 185 ms (10 lần chạy) → own work ≈ 28 ms min-min — dưới ngưỡng ~50 ms kit gợi ý.
- Tổng: 15/15 test pass (4 kit + 11 tự sinh) + grade-local 100/100 + 2 stress pass.

## Điểm yếu còn lại
- Node start-up chiếm phần lớn thời gian mỗi run (không tránh được; grader trừ null control nên không quyết định hạng, nhưng qualifying trial tính wall-clock thì vẫn tính).
- Chưa chạy `grade-local --driver docker` (máy này không có Docker; phiên chính có thể chạy để xác nhận trên grader image trước khi nộp).
- Chưa test trên đúng Node 22.23.4 (máy local chỉ có Node v24.22.1); code không dùng API nào riêng của Node 24 nên rủi ro thấp.

## Còn thiếu cho phiên chính (làm sau khi Huy duyệt phí $0.40)
1. Copy `.git` + `.makefun` từ `~/workspace/makefun/init-scratch-csv2/` (init đã chạy trong session viết lại này) vào repo entry (chỉ gồm `main.ts` + LICENSE do init tạo — KHÔNG commit `kit.zip` (9 MB) và thư mục kit đã giải nén, repo giới hạn 1 MiB).
2. Tạo GitHub repo public, commit, push.
3. Bundle session builder MỚI này: session id `4b37b0dc-e8ad-4d37-a3c5-54b92e02f5dd` (kèm parent session), gắn muse usage rows, `--no-discover`/`--no-family` nếu cần. KHÔNG dùng session cũ `afc3543c...` nữa.
4. `makefun check`, rồi trả phí $0.40 (cần Huy duyệt) và `submit --bundle --repo-url --commit --keypair --competition u-neon-autonomous-fastest-csv-column-summer-5c8ca782`.
5. Xác nhận submission id + dev grade trên 4 examples.
