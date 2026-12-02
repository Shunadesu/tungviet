================================================================
TUNG VIET - WEBSITE   |   THONG TIN KY THUAT & CHI PHI
================================================================
Ghi chu: tai lieu nay viet theo gocc nhin cua nguoi quan tri (khong phai
chuyen gia IT). Phan ky thuat cuoi cung se do ben IT phu trach.
Nhung dong trong ngoac vuong la huong dan, xoa truoc khi gui.


----------------------------------------------------------------
1. SERVER / HOSTING
   (Website duoc dat o dau, dung may, chi phi bao nhieu)
----------------------------------------------------------------
- Website chay tren 1 may chu ao (VPS) cua Hostinger.
- Cau hinh may: 1 core xu ly, 4 GB RAM, o dia 50 GB, luu duong 4 TB/thang.
  -> Da du cho website dang nay. Neu website luong truy cap tang manh
     thi IT se bao va nang cap (chi phi do khach hang thanh toan).
- May chu dung he dieu hanh Ubuntu 22.04, co cai dat san Node.js, Nginx,
  SSL (https) va PM2 de website luon hoat dong, tu dong khoi dong lai
  khi can.
- Website co 2 phan:
    * Phan khach hang + phan quan tri: dat tren Vercel (mien phi).
    * Phan he thong xu ly du lieu: dat tren may chu Hostinger.
- Du lieu duoc luu tren MongoDB Atlas (mien phi) - khong cat dat database
  rieng tren may chu.
- Trang web co "bo dem nho" (cache) de tai nhanh hon, tu lam moi khi
  co thay doi du lieu.
- Chi phi ha tang: ~160.000 VND/thang (~1,9 trieu VND/nam) do khach hang
  thanh toan truc tiep cho Hostinger.
- Bao mat: tu dong chan bot quet lam cham website, co giam sat va sao luu
  hang tuan.

[ Ghi them: ten domain, dia chi IP may chu, nguoi phu trach ... ]


----------------------------------------------------------------
2. CLOUD STORAGE
   (Du lieu, anh, file duoc luu o dau, luu duong bao nhieu)
----------------------------------------------------------------
- Co 3 noi luu du lieu:
  (1) DU LIEU CHINH (san pham, danh muc, nganh hang, thi truong, bai
      viet, don hang, bao gia, lượt tải TDS...): luu tren MongoDB Atlas.
      Co sao luu tu dong hang ngay + sao luu thu cong theo tuan.
  (2) ANH & TAI LIEU (anh san pham, file TDS/SDS): luu tren may chu,
      duong dan web dang /uploads.
      + Anh duoc tu dong chuyen sang dinh dang nhe hon (WebP) de web
        tai nhanh.
      + File PDF toi da 10 MB moi file.
  (3) SAO LUU: may chu sao luu hang tuan + database sao luu hang ngay
      luu o noi khac (khong cung may chu).
- Luu luong hien tai: duoi 1 MB - con rat nhieu du lieu.
  Uoc luong moi nam them 0,5 - 1 GB tuy so san pham.
- Hien tai khong phai tra phi them cho noi luu anh (S3/Cloudinary).
  Neu luu luong vuot 20 GB thi IT se chuyen sang luu anh tren
  Cloudflare/S3 kem CDN de tai nhanh hon.
- Quy tac an toan file tai len: chi nhan dinh dang anh/PDF dung, dung
  ten file tu dong, chan file co ma doc.

[ Ghi them: quy tac dat ten file, quy tac mo tep, nguoi duyet ... ]


----------------------------------------------------------------
3. QUAN TRI & BAO TRI
   (Ai quan ly website, lam gi, bao tri ra sao)
----------------------------------------------------------------
- Trang quan tri: admin.tungviet.fun - nguoi dung dang nhap va quan ly
  toan bo noi dung, khong can can den IT.
- Co 2 vai tro:
    * Quan tri vien: toan quyen.
    * Bien tap vien: san pham, danh muc, bai viet, hinh anh.
- KHACH O TRANG PUBLIC KHONG CO TAI KHOAN:
    * Khach gui yeu cau bao gia va tai file TDS ma khong can dang nhap.
    * Khi tai TDS, khach phai dien thong tin lien he (ho ten, email,
      so dien thoai, cong ty). Thong tin nay duoc luu lai trong trang quan
      tri o muc "Luot tai TDS" de bo phan tu van lien hoi khach.
    * Tren trang khach khong co nut "Dang nhap" / "Dang ky" va khong co
      muc "Yeu cau bao gia cua toi".
- Trang quan tri quan ly duoc:
    * San pham (them / sua / xoa, nhap hang loat tu file Excel)
    * Danh muc san pham, cay nganh hang, cay thi truong
    * Hinh anh san pham (tu dong nen), bai viet & chuyen muc
    * Don hang, bao gia, luot tai TDS, dia diem, ban lanh dao, doi tac
    * Cau hinh chung cua website (logo, lien he, thong tin SEO)
    * Bang thong ke luu luong truy cap
- Website tu dong lam gi: giu du lieu trong RAM de tai nhanh, tu lam moi
  khi co thay doi; dong bo ghi log truy cap hang ngay luc 3 gi sang;
  thong ke nguoi dung online moi 30 giay; chan bot quet; tu khoi dong
  lai neu may bi loi.
- Bao tri dinh ky:
    * Hang tuan: kiem tra may chu, dung luong, loi.
    * Hang thang: cap nhat bao mat he dieu hanh + Node.js, kiem tra
      chung chi SSL, kiem tra khoi phuc du lieu sao luu.
    * Hang quy: danh gia lai nhu cau nang cap may chu.
- Ho tro ky thuat (do ben IT phu trach):
    * 08:00 - 18:00, thu 2 den thu 6.
    * Website khong vao duoc: phan hoi trong 1 gio va xu ly trong 4 gio.
    * Loi khac: phan hoi trong 1 ngay lam viec.
- Bao hanh: 3 thang sau ban giao, loi ky thuat sua mien phi.
  Yeu cau tinh nang moi se bao gia rieng.

[ Ghi them: quy trinh duyet noi dung, nguoi phu trach, so hotline ... ]


----------------------------------------------------------------
4. CHI PHI & LO TRINH
----------------------------------------------------------------
CHI PHI DA BAO GOM TRONG HOP DONG
  Phan lap trinh website (coding) .......  4.000.000 VND
  Phan nhap lieu va viet noi dung ........  6.000.000 VND
  ---------------------------------------------------
  TONG DU AN ........................... 10.000.000 VND

CHI PHI HA TANG (khach hang thanh toan truc tiep, ~2,25 trieu VND/nam)
  May chu VPS Hostinger ........... ~1.900.000 VND/nam
  Ten mien .fun .................. ~  350.000 VND/nam
  Du lieu MongoDB + Vercel + SSL ..          0 VND

CHI PHI PHA SINH (khong nam trong 10 trieu, bao gia rieng)
  Tinh nang moi ................. 150.000 - 300.000 VND / ngay cong
  Viet them noi dung ............ 150.000 - 250.000 VND / ngay cong
  Ho tro van hanh hang thang ..... 1.500.000 - 2.500.000 VND / thang

LO TRINH (12 tuan)
  Giai doan 0 | Tuan 1     | Duong may chu, SSL, tro domain, chot
                              bang truong du lieu can nhap
  Giai doan 1 | Tuan 2-3   | Xay dung phan he thong xu ly du lieu
  Giai doan 2 | Tuan 4-6   | Giao dien khach hang + don nguyen su
  Giai doan 3 | Tuan 7-8   | Trang quan tri
  Giai doan 4 | Tuan 9-11  | Nhap lieu (chay song song tu tuan 5)
  Giai doan 5 | Tuan 12    | Kiem thu, SEO, ban giao, dao tao

MOC BAN GIAO & THANH TOAN
  M1 | Moi truong + bang truong du lieu ........... 30%
  M2 | He thong xu ly du lieu ..................... 20%
  M3 | Giao dien khach hang ...................... 20%
  M4 | Trang quan tri + du lieu da nhap ........... 20%
  M5 | Nghiem thu, ban giao, bao hanh ............ 10%

[ Ghi them: dieu kien thanh toan, so tieng xac nhan ... ]


----------------------------------------------------------------
5. YEU CAU KHACH HANG CAN CUNG CAP
----------------------------------------------------------------
  1. Quyen quan tri DNS cua ten mien tungviet.fun
  2. Tai khoan MongoDB Atlas hoac quyen tao cluster
  3. Danh muc san pham day du (Excel): ten, ma, mo ta Viet/Anh,
     thuoc tinh ky thuat, ung dung
  4. Anh san pham chat luong cao (nen trang, tu 1600px) + file TDS/SDS PDF
  5. Noi dung bai viet, thong tin nha may, R&D, lien he
  6. Nguoi dai dien phep duyet noi dung
  7. Xac nhan bang phan bo chi phi o muc 4

----------------------------------------------------------------
6. PHAN KY THUAT - BEN IT PHU TRACH
----------------------------------------------------------------
- Toan bo cau hinh may chu, he dieu hanh, cai dat Node.js / Nginx /
  SSL / PM2 / MongoDB Atlas / Vercel.
- Cau hinh khoa (mat khau, token dang nhap, CORS, rate limit).
- Giam sat may chu, xu ly su co, sao luu va khoi phuc du lieu.
- Cap nhat bao mat hang thang, kiem tra SSL.
- Nang cap he thong khi website luong truy cap tang.
- Tien hanh y kien ky thuat moi, bao gia rieng.
- Huong dan ky thuat cho ben quan tri khi ban giao.

================================================================
