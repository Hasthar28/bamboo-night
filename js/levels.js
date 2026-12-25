'use strict';
/* Dữ liệu chiến dịch: đội hình, bản đồ, mục tiêu, lời thoại.
   Lính: [loại, [[x, y, giây chờ, hướng nhìn], ...]]. Mục tiêu làm theo thứ tự "need". */
const CREW = {
  son: { name: 'Sơn', role: 'Chiến sĩ', q: 'Ném đá', bio: 'Ném đá đánh lạc hướng, vác lính ngất đi giấu.', ammo: 6 },
  lai: { name: 'Lài', role: 'Trinh sát', q: 'Bắt chuyện', bio: 'Lấy quân phục để cải trang, giữ chân lính bằng chuyện phiếm.', ammo: 0 },
  men: { name: 'Mến', role: 'Thợ săn', q: 'Bắn nỏ', bio: 'Nỏ tẩm thuốc mê, hạ lính từ xa không tiếng động.', ammo: 4 },
  bay: { name: 'Bảy', role: 'Công binh', q: 'Đặt thuốc nổ', bio: 'Cắt rào thép gai, đặt thuốc nổ rồi kích từ xa.', ammo: 5 },
  giao: { name: 'Thầy Giáo', role: 'Liên lạc viên', q: '', bio: 'Người giữ danh sách cơ sở. Không chiến đấu.', ammo: 0 },
  nam: { name: 'Năm', role: 'Dân phu', q: '', bio: 'Bị bắt đi sửa cầu. Không chiến đấu.', ammo: 0 }
};
const E_ = 0, S_ = HP, W_ = Math.PI, N_ = -HP; // hướng theo trục bản đồ

const LEVELS = [
  {
    id: 'don', name: 'Cổng đồn', when: 'Đêm thứ nhất, mưa',
    brief: ['Thầy Giáo, người giữ danh sách cơ sở của cả vùng, vừa bị bắt. Địch chưa biết thầy là ai, nhưng sẽ sớm biết.', 'Muốn cứu thầy phải biết thầy bị giam ở đâu. Sổ trực trong nhà chỉ huy của đồn canh ghi rõ việc đó.', 'Sơn và Lài lẻn vào, chép sổ trực, rồi rút về rìa tre trước khi ai kịp nhận ra.'],
    W: 46, D: 38, yards: [[8, 4, 38, 29]], team: [['son', 9.4, 32.4], ['lai', 11, 33.2]], exit: [9.4, 32.6],
    theme: { hemi: [0x8ba6bd, 0x4c4234, 1.3], moon: [0xb9cde0, 1.75], fog: [.20, .29, .36], fogk: .5, rain: 1, storm: 34, bg: [.012, .02, .027] },
    paths: [[[9, 38], [15, 33.4], [20, 31.6], [21.3, 28], [21, 21], [20.6, 17]], [[21, 22.4], [26, 23.8], [33, 23.6], [37, 23]]],
    puddles: [[21.4, 24.2, 1.5, .9], [19.4, 30.6, 1.7, 1], [25.2, 22.8, 1.3, .8], [30.2, 17.6, 1.4, .8], [13.6, 22.4, 1.3, .8], [34.4, 21.6, 1.1, .9], [23, 33.6, 1.3, .8], [27.2, 12.4, .8, 1.2], [17, 31.8, .9, .6]],
    bolts: [[29.6, 26.6], [32, 10, 1], [11, 10.6]],
    guards: [['guard', [[21.2, 27.4, 1.5, S_], [21.2, 19.6, 2, N_]]], ['guard', [[27.4, 18.4, 1.4, .8], [27.4, 6.4, 1, -.5], [13.8, 6.4, 1, -2], [13.8, 14.6, 1.2, S_], [13.8, 6.6, .5, -1]]], ['guard', [[34, 31.2, 1.8, E_], [21, 31.2, 1.8, W_]]], ['officer', [[24.6, 19.2, 2.2, 2.4], [35.6, 23.8, 2.2, .3]]]],
    objs: [
      { id: 'so', text: 'Chép sổ trực trong nhà chỉ huy', use: 'Chép sổ trực', at: [20, 15.75], done: [['lai', 'Đây rồi. "Phạm nhân già, mang kính, chuyển về đình làng Tre Ngà, chờ thẩm vấn."'], ['son', 'Đúng là thầy. Đi thôi, sáng mai là muộn.']] },
      { id: 'rut', text: 'Cả đội rút về rìa tre phía tây', exit: 1, need: ['so'] }],
    intro: [['son', 'Cổng có một lính, bờ rào có một lính nữa. Đi trong tre thì chúng không thấy.'], ['lai', 'Hạ được tên ngoài rào thì để quân phục cho Lài. Mặc vào là đi thẳng qua cổng.'], ['son', 'Nhớ tránh tên sĩ quan áo xanh. Hắn thuộc mặt từng lính một.']],
    outro: 'Sổ trực đã chép xong. Thầy Giáo bị giam ở làng Tre Ngà, cách đây nửa ngày đường.',
    build(L) {
      L.house(15, 8, 10, 7.1, { ver: 1 }); L.fence(8, 4, 38, 4); L.fence(8, 4, 8, 19); L.fence(8, 21.6, 8, 29); L.fence(8, 29, 18.6, 29); L.fence(24, 29, 38, 29); L.fence(38, 4, 38, 29);
      L.crate(16.2, 19.6, 1.3, { stack: 1 }); L.crate(17.7, 19.9); L.crate(26, 8.2, 1, { stack: 1 }); L.crate(33.6, 25.4, 1.3, { stack: 1 }); L.crate(35, 25.8); L.crate(10.6, 16.4); L.crate(11.8, 16.3, 1.2, { stack: 1 });
      L.bags(15.6, 25.6, 3.2); L.bags(24, 25.6, 3.2); L.bags(28.8, 12.6, 3, 'y'); L.truck(30.3, 21); L.shed(10, 16); L.drum(26.4, 16.6); L.drum(15.2, 20.9); L.gas(35.6, 12.4); L.gas(36.4, 13); L.gas(34.6, 19.4);
      L.tower(32, 10, [[26, 24.5], [20, 23], [13, 22.6], [18, 27], [27, 30.6], [34, 27]]);
      L.lamp(18.9, 2, 29.4); L.lamp(23.7, 2, 29.4); L.lamp(25.6, 2.4, 11.4, 0); L.lamp(14.2, 2.1, 19.3); L.lamp(34.6, 2.2, 22.9);
      L.bam([11, 10.6, 1.5], [11.6, 13, 1.2], [10.4, 24.6, 1.6], [12.2, 26.6, 1.4], [29.6, 26.6, 1.5], [31.4, 27, 1.3], [35.6, 16.6, 1.4], [30, 6, 1.2], [35.4, 6.6, 1.4], [10, 35.2, 1.6], [13, 36.6, 1.4], [16.4, 35.4, 1.4], [24.8, 34.2, 1.5], [27.6, 35.2, 1.5], [31, 33.8, 1.3], [16.6, 32.9, 1.1], [5.2, 23.4, 1.5], [4.4, 27.6, 1.6])
    }
  },
  {
    id: 'lang', name: 'Làng Tre Ngà', when: 'Chiều tối hôm sau, sương xuống',
    brief: ['Địch chiếm đình làng làm chỗ thẩm vấn. Thầy Giáo bị nhốt trong cũi tre phía đông đình.', 'Mến, thợ săn trong làng, chờ sẵn ở căn nhà tranh phía nam con đường. Nhà có treo đèn trước cửa.', 'Chìa khóa cũi nằm trong túi tên sĩ quan hay đi lại quanh giếng làng. Lấy được chìa thì cứu thầy, rồi đưa cả đội ra bìa rừng phía bắc.'],
    W: 60, D: 46, yards: [[21, 6, 43, 24], [8, 25, 27, 36]], edge: 40, team: [['son', 5, 40.4], ['lai', 6.6, 41.6], ['men', 22.5, 34, 'hide'], ['giao', 39.5, 12.6, 'cage']], exit: [55.4, 6],
    theme: { hemi: [0xb79aa6, 0x5a4a38, 1.35], moon: [0xf0b48c, 1.55], fog: [.42, .34, .36], fogk: .62, rain: 0, storm: 0, bg: [.05, .035, .04], ground: [150, 120, 70, .08] },
    paths: [[[0, 24], [12, 23.4], [24, 22.8], [33, 23.6], [46, 23], [58, 20.5]], [[31, 23.5], [30.2, 18.6]], [[24, 22.8], [23, 34], [17, 45]], [[46, 23], [51.6, 18.4], [54.6, 6]]],
    puddles: [[14, 23.2, 1.2, .7], [26.4, 24.2, 1.3, .7], [48.6, 21.6, 1.2, .8], [37.4, 17.8, 1, .7]], bolts: [],
    guards: [['guard', [[9, 23.4, 1.6, W_], [25.4, 22.8, 1.6, E_]]], ['guard', [[18.4, 26.8, 1, N_], [18.4, 35.2, 1.4, S_], [26.8, 35.2, 1.4, E_], [18.4, 35.2, .6, W_]]], ['guard', [[22.6, 20.2, 1.2, 2.4], [34.4, 20.2, 1.8, S_], [22.6, 20.2, .6, W_], [22.6, 7.4, 2, -2.4]]], ['guard', [[39.4, 15.8, 6, S_], [41.8, 15.6, 3, E_]]], ['guard', [[38, 23.4, 1.4, W_], [55, 21.2, 2.6, E_]]], ['guard', [[40.6, 33, 1.6, E_], [29, 33, 1.6, W_]]], ['guard', [[53.4, 13, 2.4, .6], [49.6, 10.4, 1.4, 2.6]]], ['officer', [[28.2, 21.4, 1.6, W_], [28.2, 28.4, 2.6, S_], [33.2, 28.4, 2.6, .7], [33.2, 21.4, 1.4, N_]], 'key']],
    objs: [
      { id: 'men', text: 'Gặp Mến ở nhà tranh phía nam đường', use: 'Gõ cửa', at: [22.5, 33.5], join: 'men', done: [['men', 'Nghe tiếng chân là biết không phải lính. Lính đi nặng lắm.'], ['son', 'Thầy Giáo sao rồi?'], ['men', 'Còn khỏe, nhốt trong cũi cạnh đình. Chìa khóa thì tên sĩ quan giữ, hắn cứ loanh quanh cái giếng.'], ['men', 'Bốn mũi tên tẩm thuốc mê đây. Chọn mục tiêu cho kỹ.']] },
      { id: 'chia', text: 'Lấy chìa khóa từ sĩ quan gần giếng', key: 1, done: [['lai', 'Có chìa rồi. Cất xác hắn vào tre đi, lính mà thấy là hỏng hết.']] },
      { id: 'cuu', text: 'Mở cũi cứu Thầy Giáo', use: 'Mở cũi', at: [39.5, 14.5], need: ['chia'], join: 'giao', cage: 1, done: [['giao', 'Các con tới thật à. Danh sách thầy thuộc trong đầu, chúng chưa lấy được chữ nào.'], ['giao', 'Nhưng nghe này: súng đạn đang dồn về lò gạch cũ. Ba hôm nữa chúng càn cả vùng.'], ['son', 'Ra khỏi đây đã, thầy.']] },
      { id: 'rut', text: 'Đưa cả đội ra bìa rừng phía bắc', exit: 1, need: ['men', 'cuu'] }],
    intro: [['lai', 'Trời chưa tối hẳn. Nấp trong tre hoặc đống rơm, đừng đứng giữa đường.'], ['son', 'Lội ruộng thì có tiếng nước. Cúi xuống mà đi.'], ['lai', 'Đèn dầu treo gần mái tranh kìa. Một hòn đá là đủ cháy, lính sẽ chạy tới dập lửa.']],
    outro: 'Thầy Giáo đã an toàn và danh sách không lọt ra ngoài. Nhưng ở lò gạch cũ, ba kho vũ khí đã đầy.',
    build(L) {
      L.house(24, 9, 12, 7, { ver: 1, dinh: 1 }); L.hut(10, 27, 5, 4); L.hut(20, 28.6, 5, 4); L.hut(41, 27, 5.5, 4); L.hut(46.6, 12, 5, 3.8); L.hut(10, 11, 5.5, 4.2, 0); L.hut(51, 28, 5, 4, 0);
      L.well(30.7, 25.6); L.cage(39.5, 12.6); L.truck(45, 18.6); L.shed(14, 16.6, 3.6, 2.8); L.crate(14.8, 17.4); L.crate(40.4, 20.4, 1.1, { stack: 1 }); L.crate(36.6, 25.6); L.crate(27, 31.2); L.gas(49.4, 17.6);
      L.hay(17, 25.2); L.hay(39.4, 9); L.hay(49.6, 25.4); L.hay(8.4, 17.6); L.hay(38.8, 28.6);
      L.field(28, 35, 12, 8); L.field(42.4, 35, 12, 8); L.field(3, 28, 5, 7);
      L.lamp(21, 2, 33.2); L.lamp(44, 2, 31.6); L.lamp(37.6, 2.1, 14.4); L.lamp(34.6, 2.2, 23); L.lamp(12.6, 2, 31.5); L.lamp(49, 2, 16.4); L.lamp(24.6, 2.1, 20.8); L.lamp(17.9, 2, 19.7);
      L.palm(8.8, 26); L.palm(27.4, 27); L.palm(40, 25.6); L.palm(47.4, 25.8); L.palm(54.4, 13); L.palm(17, 9.6); L.palm(35.8, 21.6); L.palm(16.4, 32); L.palm(20.6, 24.8);
      L.bam([19.8, 11.6, 1.5], [19.6, 15.2, 1.3], [12, 20.2, 1.3], [20.4, 18.2, 1.1], [35.6, 30.6, 1.4], [30.6, 30.8, 1.3], [25.6, 25.4, 1], [42.6, 12.6, 1.1], [41.6, 6.6, 1.3], [48.4, 8, 1], [56, 16.4, 1.5], [56.6, 24.6, 1.5], [46.8, 33.2, 1.1], [14.6, 37.6, 1.5], [10, 38.4, 1.3], [25, 38, 1.5], [20, 38.6, 1.2], [7.6, 21, 1.2], [16, 28.6, 1.1], [33, 6.4, 1])
    }
  },
  {
    id: 'vukhi', name: 'Đốt kho vũ khí', when: 'Đêm thứ năm, trời khô, trăng sáng',
    brief: ['Lò gạch bỏ hoang giờ là nơi địch chứa súng. Ba nhà kho lợp tranh, vách gỗ, trời lại khô mấy hôm liền.', 'Bảy, thợ lò cũ, đang ở lán thợ phía tây. Bảy rành thuốc nổ và biết chỗ rào yếu.', 'Đốt cả ba kho. Đèn dầu, phuy xăng đỏ, thuốc nổ, thứ gì bắt lửa được thì dùng. Cháy một kho là lính sẽ bỏ vị trí chạy tới dập.'],
    W: 60, D: 46, yards: [[12, 6, 48, 36]], edge: 38, team: [['son', 30.4, 44.2], ['lai', 31.8, 44.7], ['men', 29, 44.7], ['bay', 6.6, 29.4, 'hide']], ammo: { bay: 2 }, exit: [54.4, 40],
    theme: { hemi: [0x7d95c0, 0x44392c, 1.25], moon: [0xbcd0f5, 2.1], fog: [.15, .20, .33], fogk: .26, rain: 0, storm: 0, bg: [.012, .018, .034], ground: [150, 104, 66, .12] },
    paths: [[[27, 46], [28.4, 37], [28.6, 28], [29.6, 20.6], [38, 20], [48, 20], [60, 19.4]], [[29.6, 20.6], [22, 23], [16, 23]], [[48, 20], [53.6, 28], [54.4, 40]]],
    puddles: [[33.6, 31.8, 1.1, .7], [15, 14.6, .9, .7]], bolts: [],
    guards: [['guard', [[28.6, 34.4, 2, S_], [30.6, 27.6, 1.6, N_]]], ['guard', [[19, 39, 1.6, W_], [41, 39, 1.6, E_]]], ['guard', [[10.2, 9, 1.4, N_], [10.2, 20.6, 1.6, S_]]], ['guard', [[28.8, 15.4, 1.2, 2.4], [28.8, 7.4, 1, -2.4], [39, 7.4, 1, -.8], [39, 15.2, 1.2, .8]]], ['guard', [[35.4, 22.4, 1.2, -2.4], [46.4, 22.4, 1.2, -.8], [46.4, 30.4, 1.2, .8], [35.4, 30.4, 1.2, 2.4]]], ['guard', [[16.4, 25.4, 1.2, -2.4], [28, 25.4, .8, -.8], [28, 33.2, 1.2, .8], [16.4, 33.2, 1.2, 2.4]]], ['guard', [[20.4, 14.6, 1.2, -2.4], [26.6, 14.6, 1.2, -.8], [26.6, 21, 1.4, .8], [20.4, 21, 1.2, 2.4]]], ['guard', [[46.8, 20, 1.8, W_], [53, 20.4, 1.8, E_]]], ['officer', [[33, 18, 2, W_], [43.4, 20.4, 2, E_]]]],
    objs: [
      { id: 'bay', text: 'Gặp Bảy ở lán thợ phía tây', use: 'Gõ cửa', at: [6.6, 31.4], join: 'bay', done: [['bay', 'Biết ngay thể nào cũng có người tới. Lò này Bảy xây từng viên gạch.'], ['bay', 'Đoạn thép gai phía tây cắt được, vào là tới ngay kho gần nhất. Bảy còn hai bánh thuốc nổ thôi, dè sẻn mà dùng.'], ['son', 'Còn lại để lửa lo.']] },
      { id: 'k1', text: 'Đốt kho phía bắc', burn: 'k1' }, { id: 'k2', text: 'Đốt kho phía đông', burn: 'k2' }, { id: 'k3', text: 'Đốt kho phía tây nam', burn: 'k3' },
      { id: 'rut', text: 'Cả đội rút ra phía đông nam', exit: 1, need: ['bay', 'k1', 'k2', 'k3'] }],
    intro: [['men', 'Trăng sáng quá. Hôm nay phải bám bóng tối sau lò gạch mà đi.'], ['son', 'Đèn treo sát mái tranh. Ném vỡ đèn là lửa bén ngay.'], ['lai', 'Bén rồi thì chạy. Phuy xăng đỏ mà bắt lửa là nổ đấy.']],
    outro: 'Ba kho cháy tới sáng, đứng cách hai cánh rừng còn thấy khói. Địch gọi gấp một đoàn xe chở vũ khí khác, và đoàn xe phải qua cầu Đá.',
    build(L) {
      L.fence(12, 6, 48, 6); L.fence(12, 6, 12, 23); L.wire(12, 23, 'y'); L.fence(12, 24.7, 12, 36); L.fence(12, 36, 25.8, 36); L.fence(31.4, 36, 48, 36); L.fence(48, 6, 48, 17.8); L.fence(48, 22.2, 48, 36);
      L.kiln(17.2, 10.8); L.kiln(23.6, 10.4); L.kiln(16.8, 18.2); L.store('k1', 30, 9, 8, 4.6); L.store('k2', 37, 24, 8, 4.6); L.store('k3', 18, 27, 8, 4.6);
      L.house(40.4, 9.4, 6.4, 5, { ver: 1 }); L.hut(4.2, 27, 4.8, 3.8); L.truck(43, 33.2);
      L.lamp(35.4, 2.2, 14.4); L.lamp(39.4, 2.2, 29.4); L.lamp(27.3, 2, 30.9); L.lamp(25.4, 2.1, 36.6); L.lamp(31.8, 2.1, 36.6); L.lamp(8, 2, 31.4); L.lamp(47.4, 2.1, 17.4); L.lamp(24.4, 2.1, 17.6); L.lamp(36.6, 2.1, 18.4);
      L.gas(26.8, 28.6); L.gas(26.8, 29.6); L.gas(45.7, 25.4); L.gas(29.4, 10); L.gas(41, 17.6); L.gas(22, 24.6);
      L.bricks(20.6, 17); L.bricks(23.2, 18.4, 1.8, 1); L.bricks(31.6, 22.8, 1.8, 1.2); L.bricks(32.4, 26.4); L.bricks(14.2, 30.4, 1.2, 1.8); L.bricks(33.6, 33, 1.8, 1); L.bricks(20, 34); L.bricks(26.8, 7.6, 1, 1.6); L.crate(35.6, 15.8, 1.1, { stack: 1 }); L.crate(32, 16.4); L.crate(23, 33.4, 1.1, { stack: 1 }); L.bags(30.6, 31.4, 2.6); L.bags(45.2, 17, 2.4); L.coal(14.4, 27, 1.2); L.drum(33.4, 19.8);
      L.bam([14.2, 33.8, 1.3], [14, 22, 1.1], [32.6, 28.8, 1.2], [36.8, 33.8, 1.2], [25.4, 22.8, 1], [31.4, 7.4, .9], [44.8, 7.6, 1.1], [19.9, 7.6, 1], [23.4, 40.6, 1.4], [33, 41.2, 1.4], [38, 41.6, 1.3], [17, 41.4, 1.4], [9.6, 24.6, 1.2], [8.6, 34.6, 1.4], [50.6, 25.8, 1.2], [51, 33, 1.4], [51.6, 15.4, 1.3], [47, 41.6, 1.4], [6.6, 23.2, 1.2]); L.hay(33.4, 24.6 + .1, .9); L.palm(3.4, 32.4); L.palm(9.8, 27.4)
    }
  },
  {
    id: 'cau', name: 'Cầu Đá', when: 'Đêm thứ tám, gần sáng, sương mù dày',
    brief: ['Đoàn xe đã tới bờ đông, chờ sáng là qua cầu. Cầu sập thì vũ khí không vào được vùng.', 'Đặt thuốc nổ lên đủ ba nhịp cầu. Đưa cả đội sang bờ đông rồi mới kích nổ, vì sau đó không còn đường lui qua cầu.', 'Phía bắc có một khúc cạn lội được. Nước tới gối, đi thẳng người là lính nghe thấy.'],
    W: 64, D: 42, yards: [[15, 11, 28, 31], [38, 8, 58, 30]], edge: 40, water: [[29, -14, 8, 70]], team: [['son', 5, 34.4], ['lai', 6.6, 35.4], ['men', 4, 36.2], ['bay', 7.8, 36.6]], ammo: { bay: 4 }, exit: [58.6, 36],
    theme: { hemi: [0x9fb4bd, 0x4a4a40, 1.4], moon: [0xc8d4d8, 1.5], fog: [.34, .41, .44], fogk: .8, rain: .35, storm: 0, bg: [.03, .04, .045] },
    paths: [[[0, 20.6], [14, 21.4], [29, 21], [37, 21], [50, 21.4], [64, 19.6]], [[50, 21.4], [55.4, 29], [58.6, 36]], [[16, 21.4], [10, 28], [5, 36]]],
    puddles: [[18, 21.6, 1.4, .8], [24, 19.6, 1, .7], [41.4, 22, 1.4, .8], [48, 19.6, 1.2, .7], [55, 24, 1.1, .9]], bolts: [],
    guards: [['guard', [[25.6, 19, 1.8, W_], [25.6, 23.2, 1.8, W_]]], ['guard', [[7.4, 21, 1.6, W_], [18.6, 21.4, 1.6, E_]]], ['guard', [[28, 21, 1.4, W_], [38.4, 21, 1.4, E_]]], ['guard', [[26.6, 6.6, 1.6, N_], [26.6, 12.4, 1.4, W_]]], ['guard', [[26.8, 29.4, 1.4, W_], [26.8, 37, 1.8, S_]]], ['guard', [[39.6, 5.6, 1.6, W_], [39.6, 13.4, 1.6, E_]]], ['guard', [[42.2, 19.2, 1.2, 2.4], [55.6, 19.2, 1.2, .8], [55.6, 10.2, 1.2, -.8], [42.2, 10.2, 1.2, -2.4]]], ['guard', [[40.6, 27.4, 1.6, W_], [56, 27.4, 1.6, E_]]], ['guard', [[44.6, 33.6, 1.6, W_], [52.6, 33, 1.6, N_]]], ['officer', [[43.4, 22.6, 1.8, W_], [51.4, 21.8, 2.6, E_]]]],
    objs: [
      { id: 'n1', text: 'Phá nhịp cầu phía tây', blow: 'n1' }, { id: 'n2', text: 'Phá nhịp giữa', blow: 'n2' }, { id: 'n3', text: 'Phá nhịp phía đông', blow: 'n3' },
      { id: 'rut', text: 'Cả đội thoát ra phía đông nam', exit: 1, need: ['n1', 'n2', 'n3'] }],
    intro: [['bay', 'Ba nhịp, ba bánh, dư một. Đứng giữa mỗi nhịp mà đặt.'], ['men', 'Có tên lính đi suốt trên cầu. Để hắn cho mũi nỏ của Mến.'], ['lai', 'Lài thay đồ lính là đi qua cầu được. Mọi người lội khúc cạn phía bắc, nhớ cúi xuống.'], ['bay', 'Sang hết bờ đông rồi mới bấm F. Bấm sớm là ở lại bên này luôn đấy.']],
    outro: 'Cầu Đá gãy ba nhịp, đoàn xe nằm chết ở bờ đông. Địch bắt dân phu sửa cầu, giam họ trong toa tàu ở ga Suối Cát.',
    build(L) {
      L.solid(28.9, -14, 8.2, 17.6, 0, 'river'); L.solid(28.9, 6.6, 8.2, 12.2, 0, 'river'); L.solid(28.9, 23.2, 8.2, 34, 0, 'river'); L.field(28.8, 3.6, 8.4, 3, 1); L.bridge(28.6, 37.4, 21, 4.2, ['n1', 'n2', 'n3']);
      L.hut(18, 13, 4.6, 3.8); L.house(44.4, 11, 9, 5, { ver: 1 }); L.tower(22.4, 27.6, [[20, 21], [27, 18], [30, 21], [25, 24], [18, 24]]); L.tower(42.4, 30.6, [[38.6, 25], [42, 21], [50, 22], [52, 27], [44, 26]]);
      L.truck(45.4, 24.8); L.truck(52.8, 24.8); L.crate(39.8, 13, 1.2, { stack: 1 }); L.crate(23.8, 15.4, 1.1, { stack: 1 }); L.crate(25.1, 15.6); L.crate(49.2, 28.6, 1.2, { stack: 1 }); L.crate(50.6, 28.8); L.crate(16.4, 25.6);
      L.bags(23, 17.6, 2.4); L.bags(23, 24.2, 2.4); L.bags(39.6, 17.4, 2.2); L.bags(39.4, 24.4, .1 + 2.1); L.bags(20.4, 18.4, 2); L.gas(41.2, 14.6); L.gas(49, 27); L.gas(57, 22.6); L.drum(24.8, 26); L.drum(56.6, 12);
      L.lamp(27.6, 2.1, 18.6); L.lamp(38.4, 2.1, 18.6); L.lamp(20.2, 2, 17.6); L.lamp(39, 2.1, 27.6); L.lamp(54.6, 2.1, 22.4); L.lamp(17, 2.1, 19.8);
      L.bam([25, 10.4, 1.3], [23.6, 7, 1.4], [25.4, 3.8, 1.2], [41.6, 7.4, 1.2], [41.2, 3.4, 1.4], [16.6, 28.8, 1.4], [20, 31.4, 1.3], [24.4, 32.6, 1.3], [40, 33.8, 1.3], [48.6, 31, 1.2], [51.4, 36, 1.4], [46, 37, 1.4], [12, 25.8, 1.3], [13.4, 17.6, 1.4], [10, 24.4, 1.1], [21.8, 23.4, .9], [57.4, 14.6, 1.2], [57.6, 27, 1.2], [46.6, 8.4, 1.2], [52, 8.2, 1.2], [15.6, 11, 1.4], [14, 32.6, 1.4], [40.8, 11, 1]); L.palm(17, 16.4); L.palm(56.8, 17)
    }
  },
  {
    id: 'ga', name: 'Ga Suối Cát', when: 'Đêm thứ mười, mưa lất phất',
    brief: ['Chuyến tàu đêm sẽ chở dân phu ra công trường. Họ bị nhốt trong toa cuối, phía tây sân ga.', 'Chìa khóa toa ở trên người tên sĩ quan hay đi qua khe hở giữa hai toa tàu. Phòng trưởng ga có lệnh chuyển quân, lấy luôn thì biết địch để đạn dự trữ ở đâu.', 'Trước khi đi, phá đầu máy để tàu không chạy được.'],
    W: 66, D: 44, yards: [[14, 5, 52, 33]], edge: 40, team: [['son', 5, 38.8], ['lai', 6.6, 39.6], ['men', 4, 40.4], ['bay', 7.8, 40.8], ['nam', 12.5, 20.4, 'cage']], ammo: { bay: 2 }, exit: [60.6, 6],
    theme: { hemi: [0x9599bd, 0x4b3f3a, 1.3], moon: [0xaab6de, 1.6], fog: [.24, .25, .36], fogk: .5, rain: .7, storm: 30, bg: [.02, .02, .035] },
    paths: [[[0, 32], [12, 31.4], [24, 30.4], [40, 31], [52, 30], [58, 20], [60.6, 6]], [[24, 30.4], [25.2, 17]]],
    puddles: [[18, 30.8, 1.4, .8], [30, 28.2, 1.2, .8], [44, 29, 1.5, .9], [55.6, 24.6, 1, 1.1], [10, 26, 1.2, .8]],
    bolts: [[22.6, 32.6], [53, 13], [41.4, 33.4], [7, 13]],
    guards: [['guard', [[17.6, 16.9, 1.8, W_], [45.6, 16.9, 1.8, E_]]], ['guard', [[22.4, 15.6, 1, 2.4], [22.4, 5.2, 1.2, -2.4], [40.2, 5.2, 1.2, -.8], [40.2, 15.4, 1, .8]]], ['guard', [[9, 22.6, 1.8, W_], [22, 22.6, 1.6, E_]]], ['guard', [[40.6, 22.6, 1.6, W_], [52.6, 22.6, 1.4, E_], [52.6, 17, 1.4, N_], [52.6, 22.6, .6, S_]]], ['guard', [[20, 28.2, 1.6, W_], [47, 28.2, 1.6, E_]]], ['guard', [[5.4, 15, 1.8, N_], [5.4, 28, 1.8, S_]]], ['guard', [[57, 13, 1.8, W_], [57, 27, 1.8, S_]]], ['guard', [[30, 37, 1.6, W_], [48, 37, 1.6, E_]]], ['officer', [[25.2, 16.8, 2.4, N_], [25.2, 27, 3, S_]], 'key']],
    objs: [
      { id: 'lenh', text: 'Lấy lệnh chuyển quân trong phòng trưởng ga', use: 'Lấy lệnh', at: [31, 14.2], done: [['lai', '"Toàn bộ đạn dự trữ: kho bến sông. Khởi hành rạng sáng ngày mười ba."'], ['bay', 'Vậy là còn hai đêm.']] },
      { id: 'chia', text: 'Lấy chìa khóa từ sĩ quan', key: 1 },
      { id: 'toa', text: 'Mở toa giam phía tây', use: 'Mở toa', at: [12.5, 22.2], need: ['chia'], join: 'nam', cage: 1, done: [['nam', 'Mười hai người trong này. Ai còn chạy được tôi cho theo lối rừng cả rồi, để tôi đi với các anh chị chặn hậu.'], ['son', 'Vậy bám sát. Bấm G thì cả nhóm đi cùng nhau.']] },
      { id: 'dau', text: 'Phá đầu máy', blow: 'dau' },
      { id: 'rut', text: 'Cả đội rút ra phía bắc', exit: 1, need: ['lenh', 'toa', 'dau'] }],
    intro: [['men', 'Giữa toa thứ hai và thứ ba có khe hở. Sĩ quan cứ đi qua đó.'], ['bay', 'Hai bánh thuốc nổ, đầu máy một bánh là đủ.'], ['lai', 'Cứu người trước, nổ sau. Nổ rồi thì cả ga tỉnh dậy.']],
    outro: 'Đầu máy hỏng, dân phu thoát vào rừng. Tờ lệnh chỉ rõ nơi cuối cùng phải đến: kho đạn bến sông.',
    build(L) {
      L.tracks(20, -8, 74); L.tracks(25, -8, 74); L.wagon(12.5, 20, '#7a4632', 1); L.wagon(20.4, 20, '#5f5a44'); L.wagon(30.2, 20, '#6d4a3a'); L.wagon(38.1, 20, '#4f5c55'); L.loco('dau', 46.4, 20);
      L.house(24.4, 7, 13.2, 6.4, { ver: 1 }); L.platform(16, 15.4, 32, 2.8); L.hut(9, 26.4 + .8, 4.8, 3.8); L.tank(50.2, 11.4); L.coal(45.6, 13.4); L.shed(35, 30, 5, 3.2); L.crate(36, 30.8, 1.2, { stack: 1 }); L.crate(37.6, 31.2);
      L.tower(49.4, 32, [[44, 27], [34, 27.4], [28, 24], [38, 23], [50, 26]]);
      L.crate(18.4, 13.2, 1.2, { stack: 1 }); L.crate(19.8, 13.4); L.crate(41.6, 15.6, .9); L.crate(27, 28.8, 1.2, { stack: 1 }); L.crate(16.6, 26.8, 1.1, { stack: 1 }); L.crate(31.6, 26.6); L.bags(28.6, 30.6, 2.8); L.bags(43, 30.4, 2.6); L.bags(18.2, 24, 2.4); L.drum(42.6, 13); L.gas(50.6, 17.2); L.gas(44.4, 23.6); L.gas(33.4, 31); L.gas(16.4, 14.2);
      L.lamp(17.2, 2.2, 15.6); L.lamp(40.8, 2.2, 14.6); L.lamp(49, 2.2, 15.4); L.lamp(12.2, 2, 31.6); L.lamp(23.4, 2.2, 27); L.lamp(40.4, 2.2, 30.4); L.lamp(28, 2.2, 23); L.lamp(55, 2.2, 28.4);
      L.bam([22.6, 32.6, 1.4], [18, 33.4, 1.3], [29.4, 33.6, 1.3], [41.4, 33.4, 1.3], [15.4, 10.6, 1.4], [19.6, 8.6, 1.3], [43, 8, 1.4], [46.4, 7, 1.2], [53, 13, 1.1], [54.6, 8.4, 1.2], [54.6, 18, 1.1], [7.4, 13, 1.3], [8.4, 24.4, 1.1], [6.6, 32.8, 1.1], [14.6, 34.6, 1.4], [25, 36.4, 1.3], [37, 35.2, .9], [54, 33, 1.4], [59.6, 14, 1.4], [59.8, 22, 1.4], [10.6, 16.4, 1.2], [34, 27.8, .9], [21, 25.6 + 1, .8]); L.palm(22, 13.8); L.palm(39.4, 8)
    }
  },
  {
    id: 'kho', name: 'Kho đạn bến sông', when: 'Đêm thứ mười hai, dông lớn',
    brief: ['Lệnh chuyển quân lấy ở ga ghi rõ: toàn bộ đạn dự trữ nằm ở kho bến sông, sáng mai chở đi. Đêm nay có dông, sấm sẽ che bớt tiếng chân.', 'Bảy đặt thuốc nổ ở ba nơi: kho đạn, cột điện đài và bãi xăng. Đặt đủ rồi hãy kích nổ một lượt.', 'Khi mọi thứ bốc cháy, chạy ra bến phía đông. Thuyền chờ ở đó.'],
    W: 66, D: 48, yards: [[14, 6, 50, 38]], edge: 38, river: 56, team: [['son', 5, 42.6], ['lai', 6.4, 43.6], ['men', 4, 44.2], ['bay', 7.8, 44.8]], exit: [56.4, 30],
    theme: { hemi: [0x7f98b4, 0x40382f, 1.2], moon: [0xa8c0dc, 1.6], fog: [.16, .23, .31], fogk: .46, rain: 1.35, storm: 17, bg: [.01, .016, .024] },
    paths: [[[0, 42], [9, 39.4], [12, 32], [22, 30.6], [33, 28], [44, 28.4], [50, 30], [56, 30]], [[33, 28], [31, 20], [36, 15.6], [42, 15]]],
    puddles: [[12.4, 34, 1.4, 1], [19.4, 30.8, 1.5, .9], [30, 27.4, 1.4, .8], [39, 28.6, 1.6, .9], [33.6, 17.8, 1.2, .8], [47, 30.4, 1.3, .8], [24.6, 22.2, 1.3, .8], [44.6, 13, 1.1, .8], [52.4, 22, .9, 1.3], [29, 40.8, 1.6, .8]],
    bolts: [[25.6, 27.2], [47, 10, 1], [10, 19], [31.5, 21], [44, 35.9]],
    guards: [['guard', [[15.6, 30.6, 2, W_], [15.6, 25.6, 1.4, N_]]], ['guard', [[10.6, 12, 1.4, N_], [10.6, 26, 1.4, S_]]], ['guard', [[20, 41.2, 1.6, W_], [43, 41.2, 1.6, E_]]], ['guard', [[28.4, 19.8, 1.4, .8], [28.4, 8, 1.2, -.8], [16.2, 8, 1.2, -2.4], [16.2, 19.8, 1.4, 2.4]]], ['guard', [[42, 14.8, 2, .8], [34.8, 14.8, 1.4, 2.4], [34.8, 8.4, 1.2, -2.4], [42, 8.4, 1.2, -.8]]], ['guard', [[19.6, 30.8, 1.4, W_], [33, 28.6, .6, E_], [46.6, 29, 1.6, E_], [33, 28.6, .6, W_]]], ['guard', [[33, 36.8, 1.4, W_], [47.6, 36.8, 1.4, E_]]], ['guard', [[26.4, 32.6, 2.2, .9], [26.4, 36.4, 2.2, 2.2]]], ['guard', [[53, 26.6, 1.6, S_], [53, 12, 1.6, N_]]], ['officer', [[24, 21, 2, W_], [36.4, 24.6, 2, E_]]]],
    objs: [
      { id: 'dan', text: 'Đặt thuốc nổ phá kho đạn', blow: 'dan' }, { id: 'dai', text: 'Phá cột điện đài', blow: 'dai' }, { id: 'xang', text: 'Phá bãi xăng', blow: 'xang' },
      { id: 'rut', text: 'Cả đội ra thuyền ở bến phía đông', exit: 1, need: ['dan', 'dai', 'xang'] }],
    intro: [['bay', 'Năm bánh thuốc nổ, ba mục tiêu. Dư hai bánh phòng khi cần mở lối.'], ['men', 'Sấm rền thì lính điếc. Cứ chờ chớp rồi hẵng chạy.'], ['bay', 'Rào phía tây và phía nam có đoạn thép gai, Bảy cắt được. Đặt đủ thuốc rồi bấm F, nổ một lượt cho gọn.'], ['son', 'Nổ xong là cả đồn tỉnh. Lúc đó đừng ai dừng lại.']],
    outro: 'Kho đạn cháy sáng cả khúc sông. Cuộc càn không bao giờ diễn ra. Trên chiếc thuyền nhỏ, Thầy Giáo chờ sẵn, và năm người lặng lẽ xuôi dòng trong mưa.',
    build(L) {
      L.fence(14, 6, 50, 6); L.fence(14, 6, 14, 15); L.wire(14, 15, 'y'); L.fence(14, 16.7, 14, 28.6); L.fence(14, 32.8, 14, 38); L.fence(14, 38, 36, 38); L.wire(36, 38, 'x'); L.fence(37.7, 38, 50, 38); L.fence(50, 6, 50, 28); L.fence(50, 32, 50, 38);
      L.house(18, 10, 8.6, 6, { ver: 1 }); L.house(34, 31, 11.4, 4.4); L.shed(43, 19, 4, 3); L.ammo('dan', 38.4, 11.6); L.fuelDump('xang', 22.4, 34.4); L.mast('dai', 31.4, 23.8);
      L.tower(47, 10, [[42, 18], [46, 25], [36, 28], [44, 33], [30, 17]]); L.tower(17, 35.4, [[17, 29], [24, 28], [30, 32.6], [20, 24], [12, 34]]);
      L.truck(41, 24.6); L.crate(44, 19.8, 1.2, { stack: 1 }); L.crate(45.5, 20); L.crate(30.6, 13, 1.2, { stack: 1 }); L.crate(31.9, 13.2); L.crate(20.4, 24.6, 1.2, { stack: 1 }); L.crate(21.8, 24.8); L.crate(47.6, 33, 1.2, { stack: 1 }); L.crate(28.6, 34.6); L.crate(36, 19.6, 1.1, { stack: 1 });
      L.bags(16.4, 27.4, 3); L.bags(46, 26.6, 3); L.bags(43.6, 9.4, 3.4, 'y'); L.bags(29.6, 30.4, 2.6); L.drum(29, 25.6); L.gas(33.2, 12.8); L.gas(43, 12); L.gas(26, 30.6); L.gas(38.6, 22.4); L.gas(48.4, 15.4);
      L.lamp(14.8, 2.1, 33.2); L.lamp(49.2, 2.1, 32.4); L.lamp(39.7, 2.2, 36, 0); L.lamp(36, 2.2, 16.2); L.lamp(24.4, 2.1, 32.4); L.lamp(30, 2.2, 21.9); L.lamp(26.9, 2.3, 13, 0); L.lamp(54.4, 2, 31.6); L.lamp(46.6, 2.1, 22.8);
      L.bam([15.9, 22.6, 1.2], [18.4, 21.8, 1], [25.6, 27.2, 1.3], [30.8, 35.6, 1.2], [31.6, 9, 1.2], [47.4, 24, 1.1], [33.6, 20.6, 1], [44, 34.9 + 1.0, .7], [23, 27, 1], [30.6, 16.8, 1], [46.8, 17, 1], [18, 26, .9], [40, 18.4, 1.1], [10, 30.6, 1], [11.4, 37.4, 1.2], [15, 43.6, 1.5], [24, 44, 1.5], [33, 44, 1.5], [36.8, 43.4, 1.2], [41, 44.2, 1.4], [47, 42, 1.4], [52.6, 36, 1.4], [6.8, 21, 1.5], [7.4, 15.6, 1.5], [54.2, 18.6, .8]);
      L.dock(54.6, 30, 4.2); L.boat(59.8, 30); L.solid(56.2, -14, 24, 43.1, 0, 'river'); L.solid(56.2, 30.9, 24, 40, 0, 'river'); L.solid(58.6, 28, 20, 4, 0, 'river')
    }
  }
];
