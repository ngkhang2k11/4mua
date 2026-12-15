# Project memory

## Product intent & audience

- Four Seasons World: game 2D pixel art top-down chạy trên trình duyệt (PC + mobile), xây theo từng phần.
- Phần 1 (foundation: engine, di chuyển, camera, va chạm) — hoàn thành.
- Phần 2 (4 thế giới mùa + chunk vô hạn) — hoàn thành.
- Phần 3 (hệ thống quái vật) — **chưa có file nào được viết**; chỉ mới lập kế hoạch rồi hết hạn mức token. Người dùng sẽ nhắn "tiếp tục phần 3" để làm tiếp.
- Yêu cầu Phần 3 từ user: quái 7 cấp, chênh lệch sức mạnh giữa các cấp **phi tuyến** — càng xa cấp, chênh lệch càng lớn; cấp càng cao càng mạnh; quái cấp cao **tự hồi máu**; có **chiến thuật, biết phối hợp** với nhau.
- Phạm vi kế hoạch Phần 3: dữ liệu 7 cấp, AI truy đuổi/trở về tổ, sinh quái theo chunk, sprite + thanh máu, chiến đấu hai chiều với i-frames, bộ kiểm thử tự động tương tự phần 2.
- Cố ý chưa có: multiplayer, cổng dịch chuyển trong thế giới, hệ thống kỹ năng, lưu dữ liệu (Supabase sẽ nối khi có yêu cầu).
- Yêu cầu cốt lõi: chức năng chạy thật (không mock UI), kiến trúc modular, báo cáo trung thực về hoàn thành/tồn đọng, không tuyên bố đã kiểm thử nếu chưa chạy.
- Người dùng giao tiếp bằng tiếng Việt.

## Brand personality & voice

- Pixel art tối giản, đẹp nhưng không rườm rà; tiêu đề phong cách pixel retro.

## Visual design & UX direction

- Render hoàn toàn HTML5 Canvas, không thư viện game ngoài.
- Nhân vật pixel art 4 hướng, animation chân, di chuyển 4 hướng + chéo chuẩn hóa tốc độ.
- Mỗi mùa có identity riêng: Xuân (cỏ sáng, hoa, mưa cánh hoa), Hạ (cỏ đậm, bờ cát rộng, hạt sáng bay), Thu (đất vàng cam, lá đỏ, lá rơi), Đông (tuyết, hồ đóng băng đi được, tuyết rơi, cây chóp tuyết).
- TitleScreen có lưới chọn 4 thế giới; HUD: tên thế giới, tọa độ ô, minimap góc phải trên (palette theo mùa), nút MENU.
- Phím Q chuyển sang thế giới mùa kế tiếp trong game.
- Hiệu ứng thời tiết dạng hạt tái sử dụng vùng nhớ; minimap cache theo chunk, cập nhật khi qua ranh giới chunk.
- Mobile: joystick ảo chạm + kéo bất kỳ đâu, vẽ trong vòng render.
- Phần 3 (dự kiến): sprite quái + thanh máu hiển thị trong canvas.

## Decisions, constraints & rationale

- Vite + React; module game:
  - `src/game/core/` — loop, camera, input, constants, math.
  - `src/game/world/` — noise theo seed, config 4 mùa, chunk system (32 ô/chunk), world renderer.
  - `src/game/entities/` — player (dự kiến thêm quái vật ở đây).
  - `src/game/ui/` — minimap, joystick.
  - `src/game/GameEngine.ts` — lớp trung tâm, hệ thống mới cắm vào `update()`/`render()`.
- Chunk system: seed toàn cục đảm bảo nhất quán khi tải lại; chunk liền kề khớp nhau; giữ vùng 5x5 chunk quanh người chơi, giải phóng phần xa; quái sẽ sinh theo chunk.
- Camera bám mượt, không clamp biên (thế giới vô hạn).
- Va chạm: đẩy hình tròn người chơi khỏi ô rắn (đã sửa case khoảng cách = 0 → đẩy theo cạnh gần nhất); truy vấn qua WorldChunks; vật cản gồm nước, cây, đá (Đông: băng đi được).
- Hiệu năng: culling theo khung nhìn, tránh cấp phát đối tượng liên tục, tối ưu cho máy yếu/mobile — quan trọng khi thêm nhiều quái + AI.
- Import qua alias `@/` theo quy ước (xem `.bolt/prompt`).
- Kiểm thử: script tự chạy bằng Node, 24/24 pass (seed, reload chunk, liền khớp ranh giới, đủ địa hình mỗi mùa, va chạm, spawn xa, unload 441→25 chunk, perf). Typecheck + build pass (chạy lại sau lượt hết hạn mức).
- Chưa kiểm thử được cảm nhận trong trình duyệt thật (môi trường không có browser) — cần user preview.
- Bug đã sửa: gỡ sự kiện chạm joystick khi về menu.
- Khi nối backend sau này: giữ tham chiếu secure storage, không lưu credential trong code.

## Open questions & assumptions

- Thiết kế cụ thể 7 cấp quái (đường cong sức mạnh phi tuyến, cơ chế hồi máu, loại chiến thuật/phối hợp — bao vây, hỗ trợ, rút lui?) chưa chốt — chỉ mới lập kế hoạch.
- AI phối hợp giữa quái cần định nghĩa: giao tiếp trong phạm vi tổ? theo cấp độ? — chưa rõ.
- Quái sinh theo chunk: cần quy tắc theo mùa/loại địa hình và cân bằng mật độ — chưa quyết định.
- Cổng dịch chuyển giữa các thế giới chưa có — hiện dùng Q/menu; kiến trúc sẵn sàng thêm portal.
- Khu đặc biệt hiện chỉ là vùng hoa/khoáng sản nổi bật, chưa có cơ chế chơi riêng (có thể là chỗ đặt quái cấp cao sau này).
- Chưa rõ dữ liệu cần lưu bền vững (tiến trình, thế giới đang chơi, cài đặt) — chờ yêu cầu cụ thể.
- Cần phản hồi người dùng về cảm nhận camera, hiệu ứng thời tiết, thẩm mỹ từng mùa trên trình duyệt thật.