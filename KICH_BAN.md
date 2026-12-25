# Bamboo Night 2.5D: kịch bản và thiết kế

Game chiến thuật lén lút góc nhìn chéo, lấy cảm hứng từ Commandos đời đầu. Một đội nhỏ, sáu đêm liên tiếp, mỗi đêm một màn. Mọi nhân vật, địa danh và sự kiện đều hư cấu.

## Đội hình

| Nhân vật | Vai | Kỹ năng riêng | Điểm yếu |
|---|---|---|---|
| Sơn | Chiến sĩ | Ném đá: gây tiếng động, làm vỡ đèn dầu gây cháy. Vác lính ngất đi giấu | Không qua được cổng có lính |
| Lài | Trinh sát | Lấy quân phục của lính ngất để cải trang, bắt chuyện giữ chân lính | Sĩ quan nhận ra mặt; cúi hoặc đứng sát là lộ |
| Mến | Thợ săn | Nỏ tẩm thuốc mê, hạ lính từ xa không tiếng động | Bốn mũi tên mỗi màn |
| Bảy | Công binh | Đặt thuốc nổ, kích nổ từ xa. Cắt rào thép gai | Nổ là cả đồn tỉnh dậy |
| Thầy Giáo, Năm | Người được cứu | Không có | Không chiến đấu, phải đưa về an toàn |

## Sáu màn

1. **Cổng đồn** (đêm mưa). Sơn và Lài vào nhà chỉ huy chép sổ trực, biết Thầy Giáo bị giam ở đình làng. Màn học ném đá, hạ lính, cải trang.
2. **Làng Tre Ngà** (chiều tối, sương). Gặp Mến, lấy chìa khóa từ sĩ quan, mở cũi cứu Thầy Giáo. Thầy báo súng đang dồn về lò gạch cũ.
3. **Đốt kho vũ khí** (đêm khô, trăng sáng). Gặp Bảy, đốt ba kho lợp tranh bằng đèn dầu, phuy xăng hoặc thuốc nổ.
4. **Cầu Đá** (gần sáng, sương mù). Phá đủ ba nhịp cầu để chặn đoàn xe vũ khí. Sang bờ đông rồi mới kích nổ, hoặc lội khúc cạn phía bắc.
5. **Ga Suối Cát** (mưa lất phất). Lấy lệnh chuyển quân, mở toa giam cứu Năm, phá đầu máy.
6. **Kho đạn bến sông** (dông lớn). Phá kho đạn, cột điện đài, bãi xăng rồi rút ra thuyền.

## Thứ gây tai nạn trong màn

- **Lửa**: đèn dầu vỡ thì cháy, lửa bén mái tranh, đống rơm, phuy xăng. Lính bỏ vị trí chạy tới dập. Đứng trong lửa thì mất máu.
- **Sét**: có vòng báo trước gần hai giây. Đánh vào cây thì cháy, đánh vào chòi thì đèn pha tắt hai mươi giây, đánh trúng ai người đó bị thương.
- **Sấm**: át tiếng chân khoảng năm giây.
- **Phuy xăng đỏ**: nổ dây chuyền.
- **Nước**: lội đứng thì có tiếng, cúi thì gần như im.
- **Chòi canh**: đặt thuốc nổ dưới chân thì sập.

## Luật nhìn và nghe của lính

- Nón ngoài thấy người đứng, nón trong thấy cả người cúi.
- Vật thấp (bao cát, thùng) che được người cúi. Bụi tre và đống rơm che kín.
- Thấy đồng đội ngất thì tới đánh thức rồi lùng quanh đó.
- Báo động thì gọi lính gần nhất, bắn khi còn nhìn thấy, mất dấu thì lùng một lúc rồi về vị trí.

## Hướng phát triển tiếp

- Xếp hạng theo từng màn: không báo động, không hạ ai, dưới thời gian mục tiêu.
- Chọn độ khó: số lính, tốc độ phát hiện, số máu.
- Chó nghiệp vụ: ngửi thấy người trong tre, bị đánh lạc hướng bằng mồi.
- Bản đồ dọc sông có thuyền di chuyển được.
- Nhân vật thứ năm: cậu bé liên lạc, chui được lỗ rào và ống cống.
- Lồng tiếng thoại ngắn khi chọn nhân vật, nhạc nền theo từng màn.

## Cấu trúc mã

| File | Nội dung |
|---|---|
| `js/levels.js` | Dữ liệu sáu màn: bản đồ, lính, mục tiêu, lời thoại. Thêm màn mới ở đây |
| `js/world.js` | Bộ asset: nhà, lò gạch, cầu, tàu, xe, tre, mặt đất |
| `js/figures.js` | Nhân vật có khớp |
| `js/game.js` | Luật chơi |
| `js/render.js`, `js/shaders.js` | Ánh sáng, lửa khói, lớp phủ kiểu tranh vẽ |
| `js/ui.js`, `js/sound.js` | Giao diện, lưu và tải, âm thanh |

Mở `index.html` bằng trình duyệt là chơi được. Cần mạng để tải thư viện dựng hình và phông chữ.
