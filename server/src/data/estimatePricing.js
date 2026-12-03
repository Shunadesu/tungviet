/**
 * DỮ LIỆU BÁO GIÁ — WEBSITE TÙNG VIỆT
 *
 * Bảng báo giá được chia làm 3 nhóm:
 *   1. GROUP_DEV      — Phát triển website (11 hạng mục, tổng 4.000.000đ)
 *   2. GROUP_CONTENT  — Dịch vụ nội dung song ngữ (3 hạng mục, tổng 6.000.000đ)
 *   3. GROUP_OPTIONAL — Dịch vụ phát sinh, tuỳ chọn (4 hạng mục, KHÔNG tính vào tổng)
 *
 * Toàn bộ nội dung `requirement` / `description` đều SONG NGỮ:
 * đoạn `<p>` tiếng Việt nằm trên, đoạn `<p>` tiếng Anh nằm dưới — hiển thị
 * chung một ô trong bảng (xem estimate/src/components/EstimateTable.jsx).
 *
 * `hourlyRate` KHÔNG còn là VND/giờ (đã bỏ cột số giờ/số ngày) mà là
 * "đơn giá đơn vị" của hạng mục:
 *   - Hạng mục trọn gói (phát triển website, nội dung): đơn giá = 0 vì
 *     giá của hạng mục nằm ở `totalCost`.
 *   - Hạng mục phát sinh tính theo lượng: `hourlyRate` = giá trên 1 đơn vị
 *     tính (1 bài / 1 sản phẩm), `totalCost` = 0 vì không tính vào tổng.
 *
 * Nguồn: file này được nạp vào DB bởi `npm run seed:estimate:pricing`
 * (xem server/src/scripts/seedEstimatePricing.js).
 */

export const GROUPS = {
  DEV: 'Phát triển website',
  CONTENT: 'Dịch vụ nội dung song ngữ',
  OPTIONAL: 'Dịch vụ phát sinh (tuỳ chọn)',
};

export const GROUP_ORDER = [GROUPS.DEV, GROUPS.CONTENT, GROUPS.OPTIONAL];

/** Tổng tiền mục tiêu của bảng báo giá. */
export const TARGET_TOTAL = 10000000;
export const DEV_TOTAL = 4000000;
export const CONTENT_TOTAL = 6000000;

/**
 * Nhóm 1 — PHÁT TRIỂN WEBSITE (11 hạng mục, tổng 4.000.000đ)
 *
 * Tiền được phân bổ theo mức độ công sức; các hạng mục từng để 0đ
 * (Server và Database, Thanh toán & Vận chuyển, Thông báo & Upload media,
 * QA/Triển khai) được bổ sung để tổng nhóm đạt 4.000.000đ.
 */
export const DEV_ITEMS = [
  {
    stt: 0,
    group: GROUPS.DEV,
    feature: 'Server và Database',
    featureEn: 'Server & Database',
    totalCost: 200000,
    complexity: 'Medium',
    requirement:
      '<p>Thiết lập máy chủ, cơ sở dữ liệu và sao lưu định kỳ.</p>' +
      '<p>Set up the server, database and scheduled backups.</p>',
    description:
      '<p>Cài đặt môi trường server (Node.js, Nginx, HTTPS), kết nối cơ sở dữ liệu MongoDB, tạo index và cấu hình sao lưu tự động hằng ngày.</p>' +
      '<p>Deploy server environment (Node.js, Nginx, HTTPS), connect the MongoDB database, create indexes and configure daily automatic backups.</p>',
    notes: '',
    product: '',
  },
  {
    stt: 1,
    group: GROUPS.DEV,
    feature: 'Khảo sát & Thiết kế UI/UX',
    featureEn: 'Discovery & UI/UX Design',
    totalCost: 300000,
    complexity: 'Medium',
    requirement:
      '<p>Kickoff, sitemap, wireframe, thiết kế high-fidelity, design system, prototype duyệt.</p>' +
      '<p>Kickoff, sitemap, wireframes, high-fidelity design, design system, prototype approval.</p>',
    description:
      '<p>Khởi động dự án và khảo sát yêu cầu; xây dựng sitemap và kiến trúc thông tin; thiết kế wireframe và UI high-fidelity trên Figma với design system (màu, typography, component); prototype tương tác để khách hàng duyệt.</p>' +
      '<p>Kick off the project and gather requirements; build the sitemap and information architecture; design wireframes and high-fidelity UI in Figma with a design system (colors, typography, components); build an interactive prototype for client approval.</p>',
    notes: '',
    product: '',
  },
  {
    stt: 2,
    group: GROUPS.DEV,
    feature: 'Trang chủ, Giới thiệu, Liên hệ',
    featureEn: 'Home, About & Contact Pages',
    totalCost: 400000,
    complexity: 'Medium',
    requirement:
      '<p>3 trang tĩnh với hero, gallery và form liên hệ.</p>' +
      '<p>3 static pages with hero, gallery and contact form.</p>',
    description:
      '<p>Xây dựng 3 trang nội dung tĩnh: Trang chủ (hero, sản phẩm nổi bật, blog teaser, newsletter); Trang giới thiệu (câu chuyện công ty, đội ngũ, gallery); Trang liên hệ (form, Google Maps, Zalo, hotline).</p>' +
      '<p>Build 3 static content pages: Home (hero, featured products, blog teaser, newsletter); About (company story, team, gallery); Contact (form, Google Maps, Zalo, hotline).</p>',
    notes: '',
    product: '',
  },
  {
    stt: 3,
    group: GROUPS.DEV,
    feature: 'Catalog & Chi tiết sản phẩm',
    featureEn: 'Product Catalog & Detail Pages',
    totalCost: 300000,
    complexity: 'Medium',
    requirement:
      '<p>Danh sách + bộ lọc + chi tiết + tìm kiếm.</p>' +
      '<p>Listing + filters + detail page + search.</p>',
    description:
      '<p>Trang danh sách sản phẩm (sidebar danh mục, bộ lọc, sắp xếp, phân trang); trang chi tiết (gallery, biến thể, sản phẩm liên quan, thêm giỏ, chia sẻ); thanh tìm kiếm với auto-suggest.</p>' +
      '<p>Product listing page (category sidebar, filters, sorting, pagination); product detail page (gallery, variants, related products, add to cart, share); search bar with auto-suggest.</p>',
    notes: '',
    product: '',
  },
  {
    stt: 4,
    group: GROUPS.DEV,
    feature: 'Giỏ hàng & Thanh toán',
    featureEn: 'Cart & Checkout',
    totalCost: 500000,
    complexity: 'Medium',
    requirement:
      '<p>Giỏ hàng + checkout nhiều bước + xác nhận đơn.</p>' +
      '<p>Cart + multi-step checkout + order confirmation.</p>',
    description:
      '<p>Giỏ hàng persistent (localStorage + server), áp mã giảm giá, ước tính phí ship, mini-cart. Luồng checkout đa bước: thông tin/địa chỉ → vận chuyển → thanh toán → xác nhận đơn. Hỗ trợ khách vãng lai và đã đăng nhập.</p>' +
      '<p>Persistent cart (localStorage + server), discount codes, shipping fee estimate, mini-cart. Multi-step checkout flow: information/address → shipping → payment → order confirmation. Supports both guest and signed-in customers.</p>',
    notes: '',
    product: '',
  },
  {
    stt: 5,
    group: GROUPS.DEV,
    feature: 'Tài khoản & Lịch sử đơn',
    featureEn: 'Customer Accounts & Order History',
    totalCost: 500000,
    complexity: 'Medium',
    requirement:
      '<p>Đăng ký/đăng nhập + hồ sơ + sổ địa chỉ + lịch sử đơn.</p>' +
      '<p>Sign up / sign in + profile + address book + order history.</p>',
    description:
      '<p>Hệ thống tài khoản khách hàng: đăng ký/đăng nhập bằng email, hồ sơ cá nhân, đổi mật khẩu, sổ địa chỉ giao hàng, lịch sử đơn hàng với chi tiết trạng thái.</p>' +
      '<p>Customer account system: email sign up / sign in, personal profile, password change, shipping address book, order history with status details.</p>',
    notes: '',
    product: '',
  },
  {
    stt: 6,
    group: GROUPS.DEV,
    feature: 'Quản trị nội dung & đơn hàng (Admin)',
    featureEn: 'Admin Dashboard — Content & Order Management',
    totalCost: 1000000,
    complexity: 'High',
    requirement:
      '<p>Auth + Dashboard + CRUD Sản phẩm/Danh mục/Đơn hàng/Khách hàng + CMS.</p>' +
      '<p>Auth + Dashboard + CRUD for products, categories, orders, customers + CMS.</p>',
    description:
      '<p>Đăng nhập admin (JWT, phân quyền Admin/Staff), dashboard thống kê, CRUD sản phẩm và danh mục, quản lý đơn hàng với workflow trạng thái, quản lý khách hàng (lịch sử, ghi chú, blacklist), CMS nội dung tĩnh (banner, blog, footer), mã giảm giá và trang cài đặt hệ thống.</p>' +
      '<p>Admin authentication (JWT, Admin/Staff roles), analytics dashboard, product and category CRUD, order management with status workflow, customer management (history, notes, blacklist), static content CMS (banner, blog, footer), discount codes and system settings page.</p>',
    notes: '',
    product: '',
  },
  {
    stt: 7,
    group: GROUPS.DEV,
    feature: 'Thanh toán & Vận chuyển',
    featureEn: 'Payment & Shipping Integration',
    totalCost: 150000,
    complexity: 'Medium',
    requirement:
      '<p>COD + 1 cổng online (VNPay/MoMo) + 1 đơn vị vận chuyển (GHN/GHTK).</p>' +
      '<p>COD + 1 online gateway (VNPay/MoMo) + 1 courier API (GHN/GHTK).</p>',
    description:
      '<p>Tích hợp COD và 1 cổng thanh toán online phổ biến (VNPay hoặc MoMo) xử lý callback/IPN, đối soát giao dịch. Tích hợp API đơn vị vận chuyển (GHN hoặc GHTK) để tính phí, tạo đơn và theo dõi trạng thái đơn.</p>' +
      '<p>Integrate COD and one popular online payment gateway (VNPay or MoMo) with callback/IPN handling and transaction reconciliation. Integrate a courier API (GHN or GHTK) for shipping fee calculation, order creation and delivery tracking.</p>',
    notes: '',
    product: '',
  },
  {
    stt: 8,
    group: GROUPS.DEV,
    feature: 'Thông báo & Upload media',
    featureEn: 'Notifications & Media Upload',
    totalCost: 100000,
    complexity: 'Low',
    requirement:
      '<p>Email SMTP + SMS provider + Upload ảnh lên cloud (Cloudinary/S3).</p>' +
      '<p>SMTP email + SMS provider + cloud image upload (Cloudinary/S3).</p>',
    description:
      '<p>Tích hợp SMTP (SendGrid/Mailgun) gửi email tự động: xác nhận đơn, cập nhật vận chuyển, abandoned cart, newsletter. SMS provider cho thông báo quan trọng. Module upload media lên cloud storage với tối ưu ảnh tự động.</p>' +
      '<p>SMTP integration (SendGrid/Mailgun) for automated emails: order confirmation, shipping updates, abandoned cart, newsletter. SMS provider for critical notifications. Media upload module to cloud storage with automatic image optimization.</p>',
    notes: '',
    product: '',
  },
  {
    stt: 9,
    group: GROUPS.DEV,
    feature: 'SEO, Hiệu năng & Bảo mật',
    featureEn: 'SEO, Performance & Security',
    totalCost: 500000,
    complexity: 'High',
    requirement:
      '<p>On-page SEO + Lighthouse &gt;= 90 + HTTPS/CSP/rate-limit.</p>' +
      '<p>On-page SEO + Lighthouse &gt;= 90 + HTTPS/CSP/rate limiting.</p>',
    description:
      '<p>SEO on-page và kỹ thuật (meta, schema.org, sitemap, robots, canonical); tối ưu hiệu năng (code-splitting, lazy-load, CDN, cache) đạt Lighthouse từ 90 điểm; bảo mật nền tảng: HTTPS, HSTS, CSP, rate limiting, kiểm tra input chống XSS/NoSQL injection, nhật ký audit.</p>' +
      '<p>On-page and technical SEO (meta tags, schema.org, sitemap, robots, canonical); performance optimization (code-splitting, lazy-load, CDN, cache) targeting a Lighthouse score of 90+; baseline security: HTTPS, HSTS, CSP, rate limiting, input validation against XSS/NoSQL injection, audit logging.</p>',
    notes: '',
    product: '',
  },
  {
    stt: 10,
    group: GROUPS.DEV,
    feature: 'QA, Triển khai & Bàn giao',
    featureEn: 'QA, Deployment & Handover',
    totalCost: 50000,
    complexity: 'Medium',
    requirement:
      '<p>Test + CI/CD + Deploy production + Đào tạo admin + 30 ngày hỗ trợ.</p>' +
      '<p>Testing + CI/CD + production deploy + admin training + 30 days of support.</p>',
    description:
      '<p>Kiểm thử toàn diện (functional, cross-browser, responsive, load test); thiết lập CI/CD trên GitHub Actions; triển khai production (Vercel/Railway/AWS), chuyển DNS; đào tạo admin; bàn giao tài liệu kỹ thuật; 30 ngày hỗ trợ sau bàn giao.</p>' +
      '<p>Comprehensive testing (functional, cross-browser, responsive, load test); CI/CD setup with GitHub Actions; production deployment (Vercel/Railway/AWS) and DNS cutover; admin training; handover of technical documentation; 30 days of post-launch support.</p>',
    notes: '',
    product: '',
  },
];

/**
 * Nhóm 2 — DỊCH VỤ NỘI DUNG SONG NGỮ (3 hạng mục, tổng 6.000.000đ)
 *
 * Nội dung lấy đúng theo bảng báo giá dịch vụ nội dung của Tùng Việt.
 * Mỗi hạng mục bao phủ cả hai ngôn ngữ Việt và Anh.
 */
export const CONTENT_ITEMS = [
  {
    stt: 11,
    group: GROUPS.CONTENT,
    feature: 'Nội dung doanh nghiệp',
    featureEn: 'Corporate Content',
    totalCost: 1800000,
    complexity: 'Medium',
    requirement:
      '<p>Tổng hợp và chuẩn hóa nội dung; biên tập các trang Trang chủ, Giới thiệu, Lĩnh vực hoạt động, Năng lực (các ngành nghề, thị trường, quốc gia đang bán và phát triển), Chứng nhận, Liên hệ; điều chỉnh văn phong phù hợp với website và tối ưu trải nghiệm đọc.</p>' +
      '<p>Consolidate and standardise the content; edit the Home, About, Business Lines, Capabilities (industries, markets, countries served and under development), Certifications and Contact pages; adjust the tone of voice to fit the website and optimise the reading experience.</p>',
    description:
      '<p>Nội dung doanh nghiệp bao gồm: hồ sơ năng lực, profile, tài liệu và hình ảnh. Quy trình gồm thu thập và tổng hợp tài liệu từ Tùng Việt, chuẩn hóa cấu trúc và giọng văn, biên tập lại toàn bộ các trang nội dung tĩnh, đồng thời tối ưu cấu trúc đoạn văn và mật độ thông tin cho trải nghiệm đọc trên cả bản tiếng Việt và tiếng Anh.</p>' +
      '<p>Corporate content covers the capability profile, company profile, documentation and imagery. The workflow includes collecting and consolidating the materials supplied by Tung Viet, standardising structure and tone of voice, editing all static content pages, and optimising paragraph structure and information density for the reading experience in both Vietnamese and English.</p>',
    notes: 'Song ngữ Việt - Anh',
    product: '',
  },
  {
    stt: 12,
    group: GROUPS.CONTENT,
    feature: 'Cập nhật dữ liệu sản phẩm',
    featureEn: 'Product Data Update',
    totalCost: 3700000,
    complexity: 'High',
    requirement:
      '<p>Biên tập và trình bày nội dung sản phẩm theo cấu trúc website; phân loại sản phẩm theo nhóm sản phẩm, ngành nghề/thị trường, ứng dụng và công năng, các nhóm sản phẩm thông dụng; cập nhật nội dung và hình ảnh (do Tùng Việt cung cấp) lên website; kiểm tra tính thống nhất về bố cục, định dạng và hiển thị của toàn bộ dữ liệu.</p>' +
      '<p>Edit and present product content following the website structure; classify products by product group, industry/market, application and function, and by common product groups; publish the supplied content and imagery (provided by Tung Viet) on the website; verify consistency of layout, formatting and display across the whole dataset.</p>',
    description:
      '<p>Cập nhật toàn bộ sản phẩm hiện có của Tùng Việt dựa trên catalog. Nội dung bao gồm: biên tập mô tả sản phẩm theo cấu trúc thống nhất của website; xây dựng hệ thống phân loại theo nhóm sản phẩm, ngành nghề/thị trường, ứng dụng và công năng; nhập và định dạng hình ảnh do khách hàng cung cấp; rà soát bố cục, định dạng và cách hiển thị của toàn bộ dữ liệu sản phẩm trước khi bàn giao. Áp dụng cho cả hai ngôn ngữ Việt và Anh.</p>' +
      '<p>Update the entire existing Tung Viet product range based on the catalogue. Scope includes: editing product descriptions to a consistent website structure; building the classification system by product group, industry/market, application and function; entering and formatting the client-supplied imagery; and reviewing the layout, formatting and display of the full product dataset before handover. Applied in both Vietnamese and English.</p>',
    notes: 'Song ngữ Việt - Anh',
    product: '',
  },
  {
    stt: 13,
    group: GROUPS.CONTENT,
    feature: 'Kiểm tra, hiệu chỉnh & nghiệm thu',
    featureEn: 'Proofreading, Revision & Acceptance',
    totalCost: 500000,
    complexity: 'Low',
    requirement:
      '<p>Kiểm tra lỗi hiển thị, chính tả, bố cục và liên kết; hiệu chỉnh theo phản hồi (tối đa 5 lần dựa trên nội dung đã làm); bàn giao nội dung hoàn chỉnh.</p>' +
      '<p>Check display errors, spelling, layout and links; revise based on feedback (up to 5 rounds on the delivered content); hand over the final content.</p>',
    description:
      '<p>Sau khi hoàn tất cập nhật nội dung, tiến hành kiểm tra toàn bộ lỗi hiển thị, chính tả, bố cục và liên kết trên cả hai ngôn ngữ; hiệu chỉnh theo phản hồi của khách hàng tối đa 5 lần dựa trên nội dung đã làm; bàn giao nội dung hoàn chỉnh kèm hướng dẫn cập nhật.</p>' +
      '<p>Once the content update is complete, review all display errors, spelling, layout and links in both languages; revise according to client feedback for up to 5 rounds based on the delivered content; and hand over the final content together with update guidelines.</p>',
    notes: 'Song ngữ Việt - Anh',
    product: '',
  },
];

/**
 * Nhóm 3 — DỊCH VỤ PHÁT SINH (TUỲ CHỌN)
 *
 * KHÔNG tính vào tổng 10.000.000đ — `totalCost = 0`.
 * `hourlyRate` lưu đơn giá trên 1 đơn vị tính (1 bài / 1 sản phẩm),
 * `notes` ghi rõ đơn giá đó cho khách hàng.
 */
export const OPTIONAL_ITEMS = [
  {
    stt: 14,
    group: GROUPS.OPTIONAL,
    feature: 'Chỉnh sửa, biên tập nội dung theo yêu cầu',
    featureEn: 'Content Editing per Request',
    totalCost: 0,
    hourlyRate: 250000,
    complexity: 'Low',
    requirement:
      '<p>Chỉnh sửa, biên tập nội dung theo yêu cầu (dựa trên tài liệu khách hàng cung cấp).</p>' +
      '<p>Edit and proofread existing content per request (based on client-supplied materials).</p>',
    description:
      '<p>Dịch vụ phát sinh: biên tập hoặc chỉnh sửa nội dung theo yêu cầu riêng của khách hàng, dựa trên tài liệu khách hàng cung cấp. Đơn giá tính trên mỗi bài.</p>' +
      '<p>On-demand service: edit or proofread content per specific client request, based on client-supplied materials. Priced per article.</p>',
    notes: '250.000đ/bài',
    product: '',
  },
  {
    stt: 15,
    group: GROUPS.OPTIONAL,
    feature: 'Viết mới nội dung (500–800 từ)',
    featureEn: 'New Content Writing (500–800 words)',
    totalCost: 0,
    hourlyRate: 500000,
    complexity: 'Medium',
    requirement:
      '<p>Viết mới nội dung theo yêu cầu, dung lượng 500–800 từ.</p>' +
      '<p>Write new content per request, 500–800 words.</p>',
    description:
      '<p>Dịch vụ phát sinh: viết mới bài theo yêu cầu của khách hàng với dung lượng 500–800 từ, tối ưu SEO và đúng văn phong website. Đơn giá tính trên mỗi bài.</p>' +
      '<p>On-demand service: write a new article per client request, 500–800 words, SEO-optimised and aligned with the website tone of voice. Priced per article.</p>',
    notes: '500.000đ/bài',
    product: '',
  },
  {
    stt: 16,
    group: GROUPS.OPTIONAL,
    feature: 'Viết mới nội dung chuyên sâu (trên 800 từ)',
    featureEn: 'In-depth Content Writing (over 800 words)',
    totalCost: 0,
    hourlyRate: 0,
    complexity: 'High',
    requirement:
      '<p>Viết mới nội dung chuyên sâu trên 800 từ hoặc yêu cầu nghiên cứu thêm.</p>' +
      '<p>Write in-depth content over 800 words, or any request requiring extra research.</p>',
    description:
      '<p>Dịch vụ phát sinh: viết mới bài chuyên sâu trên 800 từ hoặc bài cần nghiên cứu thêm. Đơn giá báo giá theo từng bài sau khi tiếp nhận yêu cầu.</p>' +
      '<p>On-demand service: in-depth articles over 800 words, or articles requiring additional research. Quoted per article after the request is received.</p>',
    notes: 'Báo giá theo từng bài',
    product: '',
  },
  {
    stt: 17,
    group: GROUPS.OPTIONAL,
    feature: 'Biên tập + cập nhật sản phẩm',
    featureEn: 'Product Editing & Update',
    totalCost: 0,
    hourlyRate: 100000,
    complexity: 'Low',
    requirement:
      '<p>Biên tập và cập nhật sản phẩm: chỉnh sửa nội dung, bố cục và phân loại.</p>' +
      '<p>Edit and update products: revise content, layout and classification.</p>',
    description:
      '<p>Dịch vụ phát sinh: biên tập lại và cập nhật thông tin sản phẩm đã có trên website — chỉnh sửa nội dung, bố cục hiển thị và phân loại theo nhóm/ngành nghề. Đơn giá tính trên mỗi sản phẩm.</p>' +
      '<p>On-demand service: re-edit and update products already published on the website — revising content, display layout and classification by group/industry. Priced per product.</p>',
    notes: '100.000đ/sản phẩm',
    product: '',
  },
];

/** Toàn bộ 18 hạng mục, đã sắp xếp theo STT. */
export const ALL_ITEMS = [...DEV_ITEMS, ...CONTENT_ITEMS, ...OPTIONAL_ITEMS].sort(
  (a, b) => a.stt - b.stt
);
