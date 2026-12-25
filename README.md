# Bamboo Night

Game hành động lén lút nhìn từ trên xuống, lấy cảm hứng từ Commandos. Một chiến sĩ đột nhập đồn địch trong đêm mưa, lấy cặp tài liệu ở nhà chính rồi thoát ra chiếc thuyền ngoài bờ sông.

*A top-down stealth game in one HTML file: plain JavaScript, Canvas 2D and WebGL 2, with no build step and no image assets.*

![Đèn pha quét qua sân đồn](docs/san-don.jpg)

## Chạy game

Tải repo về rồi mở `index.html` bằng Chrome, Edge, Firefox hoặc Safari bản mới (cần WebGL 2). Không phải cài đặt hay build. Mạng chỉ dùng để tải font từ Google Fonts.

## Điều khiển

| Phím | Tác dụng |
|---|---|
| WASD, phím mũi tên hoặc bấm chuột | Di chuyển |
| C hoặc Space | Cúi, đứng dậy |
| Q rồi bấm chuột | Ném đá đánh lạc hướng |
| E | Đánh ngất lính từ phía sau, lấy cặp tài liệu |
| Lăn chuột | Phóng to, thu nhỏ |
| P hoặc Esc | Tạm dừng |

Trên điện thoại: chạm để đi, dùng các nút ở cuối màn hình.

## Luật tàng hình

- Nón tầm nhìn có hai vùng. Vùng trong (đậm) thấy cả người đang cúi. Vùng ngoài (nhạt) chỉ thấy người đang đứng.
- Tường, xe tải, thùng xếp cao và tre chắn hoàn toàn tầm nhìn. Bao cát, thùng thấp và thùng phuy chỉ che người đang cúi.
- Đi thẳng người gây tiếng động, giẫm vũng nước còn to hơn. Cúi thì gần như không có tiếng, trừ khi giẫm nước.
- Lính bị ngất sẽ được đánh thức nếu lính khác nhìn thấy.
- Đứng dưới ánh đèn thì bị phát hiện nhanh hơn.

## Cấu trúc code

Toàn bộ nằm trong `index.html`, chia thành các phần có tiêu đề dạng `/* ---------- tên ---------- */`:

| Phần | Nội dung |
|---|---|
| `helpers` | Số ngẫu nhiên có seed (cảnh luôn vẽ giống nhau), nhiễu, hàm toán |
| `level` | Dữ liệu bản đồ: tường, thùng, tre, vũng nước, đèn, chòi canh |
| `geometry` | Bắn tia, đa giác tầm nhìn (`fan`), va chạm, tìm đường A* (`findPath`) |
| `painting` | Vẽ nền, tán tre, mái nhà, nhân vật bằng nét cọ; tính sẵn bóng trăng và ánh đèn dầu |
| `WebGL` | Các shader và việc nạp texture |
| `view` | Camera, kích thước màn hình, đổi tọa độ |
| `game state` | Trạng thái ván chơi, tầm nhìn, tiếng động, AI lính và đèn pha, hàm `step` |
| `interface` | HUD, bảng thông báo, bàn phím, chuột, cảm ứng |
| `sound` | Âm thanh tổng hợp bằng Web Audio |
| `drawing` | Vẽ từng khung hình, nón tầm nhìn và các dấu chỉ dẫn |
| `loop` | Vòng lặp chính và trình tự tải |

### Một khung hình được vẽ thế nào

1. **Lúc tải trang:** cảnh được vẽ bằng nét cọ lên hai canvas lớn (nền và tán che), rồi đi qua bộ lọc Kuwahara để các nét gộp thành mảng màu như tranh.
2. **Lượt màu:** nền, nhân vật, tán tre và mái nhà được ghép vào một texture. Tre mờ đi quanh người chơi, mái nhà ẩn khi bạn vào trong.
3. **Lượt ánh sáng:** shader `FC` cộng ánh trăng, đèn dầu, đèn pha, sương, mưa và phản chiếu trên mặt ướt. Độ nổi của nét cọ được suy ra từ độ sáng của màu.
4. **Lớp trên cùng:** một canvas 2D vẽ nón tầm nhìn, vòng tiếng động và mũi tên mục tiêu.

Nếu máy chạy chậm, game tự giảm độ phân giải lượt ánh sáng.

### AI của lính

| Trạng thái (`g.st`) | Lính làm gì |
|---|---|
| `patrol` | Đi theo tuyến cố định |
| `look` | Dừng lại, nhìn về phía nghi ngờ |
| `go` | Đi tới chỗ có tiếng động hoặc nơi thấy bạn lần cuối |
| `scan` | Nhìn quanh, lục soát gần đó |
| `alert` | Đuổi theo và bắn |
| `revive` | Đánh thức đồng đội bị ngất |

Mức nghi ngờ `g.m` chạy từ 0 đến 1, tăng nhanh hơn khi bạn ở gần hoặc đứng chỗ sáng. Đạt 1 thì lính báo động.

## Chỉnh nhanh

| Muốn đổi | Sửa ở đâu |
|---|---|
| Tầm nhìn của lính | `OUT` (vùng ngoài), `INN` (vùng trong), `FOV` (nửa góc nón, radian) |
| Tuyến tuần tra | `routes`: mỗi điểm là `[x, y, giây chờ, hướng nhìn]` |
| Đường quét của đèn pha | `lights` trong hàm `reset` |
| Số viên đá, máu | `rocks` và `hp` trong hàm `reset` |
| Vật cản, tre, đèn, vũng nước | `solids`, `bamboo`, `lamps`, `puddles` trong phần `level` |

Bản đồ rộng 1800 × 1200 đơn vị, gốc tọa độ ở góc trên bên trái.

Khi đang chạy, mở console và gõ `game.s` để xem trạng thái ván chơi.

![Bên trong khu đồn, gần cổng](docs/cong-don.jpg)
