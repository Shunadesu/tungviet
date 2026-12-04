/**
 * DỮ LIỆU BÁO GIÁ — WEBSITE TÙNG VIỆT
 *
 * Bảng báo giá được chia làm 3 nhóm:
 *   1. GROUP_DEV      — Phát triển website (11 hạng mục, tổng 3.500.000đ)
 *   2. GROUP_CONTENT  — Dịch vụ nội dung song ngữ (3 hạng mục, tổng 5.500.000đ)
 *   3. GROUP_OPTIONAL — Dịch vụ phát sinh, tuỳ chọn (4 hạng mục, KHÔNG tính vào tổng)
 *
 * Toàn bộ nội dung `requirement` / `description` đều SONG NGỮ:
 * đoạn `<p>` tiếng Việt nằm trên, đoạn `<p>` tiếng Anh nằm dưới — hiển thị
 * chung một ô trong bảng (xem estimate/src/components/EstimateTable.jsx).
 *
 * Các hạng mục được viết theo ĐÚNG tính năng trang đang chạy: catalog sản phẩm
 * + yêu cầu báo giá, đa ngôn ngữ Việt/Anh. Vì vậy KHÔNG có các hạng mục
 * giỏ hàng, checkout, thanh toán, vận chuyển, tài khoản khách hàng,
 * máy chủ & cơ sở dữ liệu (chi phí hạ tầng do khách hàng chủ trì).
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
export const TARGET_TOTAL = 9000000;
export const DEV_TOTAL = 3500000;
export const CONTENT_TOTAL = 5500000;

/**
 * Nhóm 1 — PHÁT TRIỂN WEBSITE (11 hạng mục, tổng 3.500.000đ)
 *
 * Mỗi hạng mục bám sát tính năng thực tế đang chạy trên website:
 * trang chủ dựng động, trang doanh nghiệp, catalog sản phẩm nhiều chiều lọc,
 * tìm kiếm toàn cục + so sánh + yêu thích, cây ngành & cây thị trường,
 * tin tức, form yêu cầu báo giá, đa ngôn ngữ Việt/Anh, quản trị nội dung,
 * SEO & hiệu năng & bảo mật, rồi QA – triển khai – bàn giao.
 */
export const DEV_ITEMS = [
  {
    stt: 0,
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
    stt: 1,
    group: GROUPS.DEV,
    feature: 'Trang chủ & Trang doanh nghiệp',
    featureEn: 'Home & Corporate Pages',
    totalCost: 400000,
    complexity: 'Medium',
    requirement:
      '<p>Trang chủ dựng động + Giới thiệu, HĐQT, Ban lãnh đạo, Chi nhánh (bản đồ), liên hệ nổi.</p>' +
      '<p>Dynamic home page plus About, Board of Directors, Leadership, Locations (map) and a floating contact bar.</p>',
    description:
      '<p>Trang chủ với các section cấu hình động (hero slider, lý do chọn, thị trường nổi bật, sản phẩm tiêu biểu, đối tác, chứng nhận, tin tức) — quản trị thay đổi trực tiếp trên trang quản trị mà không cần sửa mã nguồn. Các trang doanh nghiệp: Giới thiệu (câu chuyện, năng lực, chứng nhận), Hội đồng quản trị, Ban lãnh đạo, Chi nhánh/Địa điểm kèm bản đồ nhúng; thanh liên hệ nổi (hotline, email, Zalo) hiển thị trên mọi trang.</p>' +
      '<p>The home page is built from configurable sections (hero slider, why-us, featured markets, highlighted products, partners, certificates, news teaser) that the client edits directly from the admin panel without touching any code. Corporate pages: About (story, capabilities, certifications), Board of Directors, Leadership, and Locations with an embedded map; a floating contact bar (hotline, email, Zalo) is shown across every page.</p>',
    notes: '',
    product: '',
  },
  {
    stt: 2,
    group: GROUPS.DEV,
    feature: 'Danh mục & Chi tiết sản phẩm',
    featureEn: 'Product Catalog & Detail Pages',
    totalCost: 400000,
    complexity: 'Medium',
    requirement:
      '<p>Danh sách + bộ lọc đa chiều + chi tiết sản phẩm + tải tài liệu TDS/SDS.</p>' +
      '<p>Listing + multi-dimensional filters + product detail + TDS/SDS download.</p>',
    description:
      '<p>Trang danh sách sản phẩm với bộ lọc theo ngành ứng dụng, nhóm sản phẩm, thị trường, công nghệ, ứng dụng và khoảng điểm hóa mềm; sắp xếp và phân trang (tải thêm). Trang chi tiết sản phẩm gồm thư viện ảnh, bảng thông số kỹ thuật, bảng mã sản phẩm, sản phẩm liên quan, đếm lượt xem và chức năng tải tài liệu TDS/SDS kèm biểu mẫu thu thập thông tin liên hệ trước khi tải.</p>' +
      '<p>The product listing page supports filtering by industry, product line, market, technology, application and softening-point range, plus sorting and pagination (load more). The product detail page includes an image gallery, a technical specification table, an SKU table, related products, a view counter and a TDS/SDS download function that collects contact information before the file is released.</p>',
    notes: '',
    product: '',
  },
  {
    stt: 3,
    group: GROUPS.DEV,
    feature: 'Tìm kiếm toàn cục, So sánh & Yêu thích sản phẩm',
    featureEn: 'Global Search, Compare & Wishlist',
    totalCost: 250000,
    complexity: 'Medium',
    requirement:
      '<p>Tìm kiếm Cmd/Ctrl+K + lịch sử tìm kiếm + so sánh tối đa 4 sản phẩm + danh sách yêu thích.</p>' +
      '<p>Cmd/Ctrl+K search + search history + compare up to 4 products + wishlist.</p>',
    description:
      '<p>Ô tìm kiếm toàn cục mở bằng phím tắt Cmd/Ctrl+K, gợi ý đồng thời sản phẩm, tin tức và thị trường, lưu lịch sử tìm kiếm trên trình duyệt. Chức năng so sánh tối đa 4 sản phẩm: chọn từ danh sách, so sánh thông số song song trên bảng, khung so sánh nổi trên màn hình. Danh sách yêu thích lưu cục bộ, cho phép lưu và xóa nhanh sản phẩm quan tâm.</p>' +
      '<p>A global search box opened with the Cmd/Ctrl+K shortcut suggests products, articles and markets at the same time and keeps a search history in the browser. The compare function lets visitors pick up to 4 products and review their specifications side by side in a comparison table, with a floating compare bar on screen. The wishlist is stored locally so visitors can save and remove products of interest quickly.</p>',
    notes: '',
    product: '',
  },
  {
    stt: 4,
    group: GROUPS.DEV,
    feature: 'Cây ngành & Cây thị trường tra cứu',
    featureEn: 'Industry & Market Tree Lookup',
    totalCost: 450000,
    complexity: 'High',
    requirement:
      '<p>Cây ngành, cây thị trường, bảng tra cứu, bộ lọc theo công nghệ & ứng dụng.</p>' +
      '<p>Industry tree, market tree, lookup tables, filtering by technology and application.</p>',
    description:
      '<p>Hệ thống cây ngành và cây thị trường: quản lý cấu trúc phân cấp ngành ứng dụng và thị trường (công nghệ, ứng dụng, nhóm sản phẩm liên quan) trên trang quản trị; phía người dùng là các trang tra cứu dạng bảng, tab chi tiết theo thị trường và modal xem tài liệu chi tiết, kèm liên kết tới sản phẩm tương ứng. Bộ lọc sản phẩm dựa trên cây ngành và cây thị trường được áp dụng thống nhất cho danh sách, tìm kiếm và trang chi tiết.</p>' +
      '<p>The industry and market tree system: the hierarchical structure of industries and markets (technologies, applications, related product lines) is managed from the admin panel; on the visitor side it is exposed as lookup tables, per-market detail tabs and sub-document modals, each linked to the relevant products. Product filtering driven by the industry and market trees is applied consistently across listings, search and detail pages.</p>',
    notes: '',
    product: '',
  },
  {
    stt: 5,
    group: GROUPS.DEV,
    feature: 'Tin tức & Bài viết',
    featureEn: 'News & Articles',
    totalCost: 200000,
    complexity: 'Low',
    requirement:
      '<p>Danh sách tin tức + chuyên mục + trang chi tiết + phân trang + teaser trên trang chủ.</p>' +
      '<p>News listing + categories + article detail + pagination + home page teaser.</p>',
    description:
      '<p>Chuyên mục tin tức, danh sách bài viết có phân trang, trang chi tiết bài viết với nội dung rich text, hình ảnh và bài liên quan; phần teaser tin tức hiển thị trên trang chủ và các nút liên hệ nhúng trong bài viết để khách hàng gửi yêu cầu báo giá ngay khi đang đọc.</p>' +
      '<p>News categories, an article listing with pagination, and an article detail page with rich-text content, imagery and related articles; a news teaser appears on the home page, and contact buttons embedded in articles let visitors send a quote request while reading.</p>',
    notes: '',
    product: '',
  },
  {
    stt: 6,
    group: GROUPS.DEV,
    feature: 'Form yêu cầu báo giá & Thu thập khách hàng tiềm năng',
    featureEn: 'Quote Request & Lead Capture',
    totalCost: 250000,
    complexity: 'Medium',
    requirement:
      '<p>Form báo giá + tự lưu dữ liệu + hệ thống quản lý yêu cầu trên admin.</p>' +
      '<p>Quote form + autosave + request management in the admin panel.</p>',
    description:
      '<p>Form yêu cầu báo giá (họ tên, điện thoại, email, công ty, thông tin sản phẩm, thị trường và dòng sản phẩm quan tâm) với cơ chế tự lưu nháp để khách không mất dữ liệu; section kêu gọi báo giá hiển thị trên mọi trang với hotline cấu hình được. Mọi yêu cầu, lượt tải tài liệu và thông tin liên hệ được lưu vào hệ thống để đội ngũ Tung Việt theo dõi và phản hồi trên trang quản trị.</p>' +
      '<p>The quote request form (name, phone, email, company, product information, markets and product lines of interest) autosaves drafts so visitors never lose their input; a configurable quote CTA with a hotline is shown across all pages. Every request, document download and contact record is stored in the system so the Tung Viet team can follow up and respond from the admin panel.</p>',
    notes: '',
    product: '',
  },
  {
    stt: 7,
    group: GROUPS.DEV,
    feature: 'Đa ngôn ngữ Việt – Anh',
    featureEn: 'Vietnamese – English Bilingual',
    totalCost: 300000,
    complexity: 'High',
    requirement:
      '<p>Song ngữ toàn trang + dữ liệu song ngữ + SEO hreflang + chuyển ngôn ngữ tức thì.</p>' +
      '<p>Fully bilingual UI + bilingual data + hreflang SEO + instant language switching.</p>',
    description:
      '<p>Toàn bộ giao diện song ngữ Việt/Anh với tiền tố URL riêng cho từng ngôn ngữ, chuyển đổi tức thì và tự nhớ lựa chọn của người dùng. Dữ liệu cũng được quản lý song ngữ ngay trong trang quản trị: tên, mô tả, thông số và hình ảnh kèm bản tiếng Anh tương ứng; server trả dữ liệu đúng ngôn ngữ theo tham số và chuẩn hoá hiển thị. SEO đa ngôn ngữ gồm canonical, hreflang và sitemap riêng cho từng phiên bản.</p>' +
      '<p>The entire interface is bilingual in Vietnamese and English with a dedicated URL prefix per language, instant switching and persistence of the visitor preference. Data is bilingual too, managed from the admin panel where each record carries its English counterpart for names, descriptions, specifications and imagery; the server returns the correct language version and normalises the display. Multilingual SEO covers canonical tags, hreflang annotations and a separate sitemap per language version.</p>',
    notes: '',
    product: '',
  },
  {
    stt: 8,
    group: GROUPS.DEV,
    feature: 'Quản trị nội dung (Admin CMS)',
    featureEn: 'Content Management (Admin)',
    totalCost: 400000,
    complexity: 'High',
    requirement:
      '<p>Đăng nhập + phân quyền + CRUD sản phẩm/danh mục/cây ngành/cây thị trường/tin tức + cấu hình site + upload media + thống kê.</p>' +
      '<p>Auth + roles + CRUD for products, categories, industry/market trees and news + site configuration + media upload + analytics.</p>',
    description:
      '<p>Trang quản trị với đăng nhập và phân quyền (quản trị viên/biên tập viên): quản lý sản phẩm, nhóm sản phẩm, cây ngành, cây thị trường, tin tức và chuyên mục, hội đồng quản trị, ban lãnh đạo, chi nhánh, đối tác và chứng nhận; cấu hình toàn bộ nội dung trang chủ, liên hệ nổi, footer và thông tin công ty; thư viện media upload lên cloud storage kèm tối ưu ảnh; quản lý yêu cầu báo giá và lượt tải tài liệu; dashboard thống kê truy cập với dữ liệu địa lý.</p>' +
      '<p>An admin panel with authentication and role-based access (administrator/editor) covering products, product lines, industry tree, market tree, news and categories, board of directors, leadership, locations, partners and certificates; configuration of all home page content, the floating contact bar, the footer and company information; a media library backed by cloud storage with automatic image optimisation; management of quote requests and document downloads; and an analytics dashboard with visitor and geo data.</p>',
    notes: '',
    product: '',
  },
  {
    stt: 9,
    group: GROUPS.DEV,
    feature: 'SEO, Hiệu năng & Bảo mật',
    featureEn: 'SEO, Performance & Security',
    totalCost: 300000,
    complexity: 'High',
    requirement:
      '<p>On-page SEO + schema.org + sitemap + Lighthouse &gt;= 90 + HTTPS/CSP/rate-limit.</p>' +
      '<p>On-page SEO + schema.org + sitemap + Lighthouse &gt;= 90 + HTTPS/CSP/rate limiting.</p>',
    description:
      '<p>SEO on-page và kỹ thuật (meta, schema.org cho sản phẩm/bài viết/breadcrumb, sitemap.xml, robots.txt, canonical); tối ưu hiệu năng (lazy-load ảnh, code-splitting, cache) đạt Lighthouse từ 90 điểm; bảo mật nền tảng: HTTPS, HSTS, CSP, CORS theo danh sách miền, rate limiting, kiểm tra input chống XSS/NoSQL injection, sanitize nội dung rich text và nhật ký truy cập.</p>' +
      '<p>On-page and technical SEO (meta tags, schema.org for products, articles and breadcrumbs, sitemap.xml, robots.txt, canonical URLs); performance optimisation (lazy-loaded images, code splitting, caching) targeting a Lighthouse score of 90+; baseline security: HTTPS, HSTS, CSP, a domain allow-list for CORS, rate limiting, input validation against XSS and NoSQL injection, rich-text sanitisation and access logging.</p>',
    notes: '',
    product: '',
  },
  {
    stt: 10,
    group: GROUPS.DEV,
    feature: 'QA, Triển khai & Bàn giao',
    featureEn: 'QA, Deployment & Handover',
    totalCost: 250000,
    complexity: 'Medium',
    requirement:
      '<p>Test + CI/CD + triển khai production + đào tạo admin + 30 ngày hỗ trợ.</p>' +
      '<p>Testing + CI/CD + production deploy + admin training + 30 days of support.</p>',
    description:
      '<p>Kiểm thử toàn diện (functional, cross-browser, responsive, hiệu năng); thiết lập CI/CD; triển khai production (Vercel/Railway/AWS) và trỏ tên miền; đào tạo đội ngũ Tùng Việt sử dụng trang quản trị; bàn giao tài liệu kỹ thuật và hướng dẫn cập nhật nội dung; 30 ngày hỗ trợ sau bàn giao.</p>' +
      '<p>Comprehensive testing (functional, cross-browser, responsive and performance); CI/CD setup; production deployment (Vercel/Railway/AWS) and domain cutover; training for the Tung Viet team on using the admin panel; handover of technical documentation and content update guidelines; 30 days of post-launch support.</p>',
    notes: '',
    product: '',
  },
];

/**
 * Nhóm 2 — DỊCH VỤ NỘI DUNG SONG NGỮ (3 hạng mục, tổng 5.500.000đ)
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
    totalCost: 1700000,
    complexity: 'Medium',
    requirement:
      '<p>Tổng hợp và chuẩn hóa nội dung; biên tập các trang Trang chủ, Giới thiệu, Lĩnh vực hoạt động, Năng lực (các ngành nghề, thị trường, quốc gia đang bán và phát triển), Chứng nhận, Hội đồng quản trị, Ban lãnh đạo, Chi nhánh; điều chỉnh văn phong phù hợp với website và tối ưu trải nghiệm đọc.</p>' +
      '<p>Consolidate and standardise the content; edit the Home, About, Business Lines, Capabilities (industries, markets, countries served and under development), Certifications, Board of Directors, Leadership and Locations pages; adjust the tone of voice to fit the website and optimise the reading experience.</p>',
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
    totalCost: 3300000,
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
 * KHÔNG tính vào tổng 9.000.000đ — `totalCost = 0`.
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
