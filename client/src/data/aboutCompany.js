import heroBanner from '../assets/placeholder-banner.svg';

/**
 * Nội dung trang Giới thiệu (hard-code, song ngữ vi/en).
 *
 * Ghi chú thay ảnh thật:
 *  - `hero.slides[].image`  : ảnh toàn cảnh nhà máy (khung swiper bên phải hero).
 *  - `company.image`        : ảnh doanh nghiệp / nhà máy (cột trái mục Giới thiệu công ty).
 *  - `company.extraImage`   : ảnh nhà máy bổ sung (dải rộng dưới mục Giới thiệu công ty),
 *                             để `null` nếu chưa có.
 * Hiện tại các slot đang dùng ảnh placeholder trong `src/assets`.
 */
export const aboutCompany = {
  vi: {
    seoTitle: 'Giới thiệu',
    seoDescription:
      'Công Ty Cổ Phần Hóa Phẩm Tùng Việt - nhà sản xuất nhựa thông, rosin và các sản phẩm chế biến từ nhựa thông tại Việt Nam.',
    hero: {
      badge: 'Giới thiệu',
      title: 'Công Ty Cổ Phần Hóa Phẩm Tùng Việt',
      subtitle: 'Chế biến chuyên sâu nhựa thông từ nguyên liệu trong nước',
      slides: [
        {
          id: 'panorama',
          image: heroBanner,
          alt: 'Toàn cảnh nhà máy Tùng Việt tại Khu công nghiệp Nhơn Trạch II',
        },
        {
          id: 'production',
          image: heroBanner,
          alt: 'Khu vực sản xuất chế biến nhựa thông',
        },
        {
          id: 'warehouse',
          image: heroBanner,
          alt: 'Kho nguyên liệu và thành phẩm của nhà máy',
        },
      ],
    },
    company: {
      eyebrow: 'Về chúng tôi',
      title: 'Giới thiệu công ty',
      paragraphs: [
        'Chúng tôi bắt đầu sản xuất hóa chất từ năm 2007 với đội ngũ chuyên gia và kỹ sư giỏi, giàu kinh nghiệm.',
        'Đến đầu năm 2011, với nhu cầu mở rộng sản xuất, Nhà Máy Tùng Việt được xây dựng mới, chuyên về chế biến nhựa thông.',
        'Là nhà máy của Việt Nam chế biến chuyên sâu từ nguyên liệu nhựa thông thô trong nước, chúng tôi sản xuất các sản phẩm từ nhựa thông như Rosin Modified Maleic Resin, Rosin Glycerin Ester, Nhựa Sơn Giao Thông, Colophan, Tinh Dầu Thông, Pine Oil và nhiều sản phẩm khác.',
      ],
      image: heroBanner,
      imageAlt: 'Nhà máy chế biến nhựa thông Tùng Việt',
      extraImage: heroBanner,
      extraImageAlt: 'Toàn cảnh khu sản xuất của nhà máy Tùng Việt',
    },
    fields: {
      title: 'Lĩnh vực hoạt động',
      items: [
        {
          title: 'Nghiên cứu & Phát triển',
          subtitle: 'Research & Development',
          description:
            'Đội ngũ chuyên gia không ngừng nghiên cứu, cải tiến quy trình và phát triển các dòng nhựa thông biến tính phù hợp với nhu cầu từng ngành.',
          image: heroBanner,
        },
        {
          title: 'Sản xuất',
          subtitle: 'Manufacturing',
          description:
            'Sản xuất nhựa thông, nhựa biến tính phục vụ các ngành keo dán, sơn phủ, mực in, giấy, cao su, dược phẩm, mỹ phẩm và phụ gia thực phẩm.',
          image: heroBanner,
        },
        {
          title: 'Xuất khẩu',
          subtitle: 'Export',
          description:
            'Sản phẩm được xuất khẩu tới nhiều thị trường quốc tế, đáp ứng tiêu chuẩn chất lượng và yêu cầu kỹ thuật của từng khách hàng.',
          image: heroBanner,
        },
      ],
    },
    historyBadge: 'Lịch sử',
    historyTitle: 'Lịch sử hình thành',
    historyImageLabel: 'Ảnh tư liệu',
    history: [
      {
        year: '2011',
        title: 'Thành lập',
        text: 'Khởi đầu sản xuất nhựa thông.',
        image: null,
        imageAlt: 'Tư liệu những ngày đầu thành lập Tùng Việt',
      },
      {
        year: '2013',
        title: 'Mở rộng',
        text: 'Phát triển nhựa thông biến tính, công suất 10.000 tấn/năm.',
        image: null,
        imageAlt: 'Tư liệu giai đoạn mở rộng sản xuất',
      },
      {
        year: '2016',
        title: 'Đổi mới',
        text: 'Đầu tư nghiên cứu và phát triển các dòng nhựa biến tính.',
        image: null,
        imageAlt: 'Tư liệu hoạt động nghiên cứu và phát triển',
      },
      {
        year: '2020',
        title: 'Vươn ra quốc tế',
        text: 'Mở rộng thị trường xuất khẩu, tăng sản lượng 20%.',
        image: null,
        imageAlt: 'Tư liệu xuất khẩu sản phẩm ra thị trường quốc tế',
      },
      {
        year: '2021',
        title: 'Tăng công suất',
        text: 'Đầu tư dây chuyền, đạt 20.000 tấn sản phẩm/năm.',
        image: null,
        imageAlt: 'Tư liệu dây chuyền sản xuất mới',
      },
      {
        year: '2025',
        title: 'Phát triển',
        text: 'Sản lượng đạt 25.000 tấn sản phẩm/năm.',
        image: null,
        imageAlt: 'Tư liệu nhà máy Tùng Việt giai đoạn phát triển',
      },
    ],
    factsTitle: 'Tùng Việt tính đến nay',
    facts: [
      { value: 2007, isYear: true, label: 'Năm bắt đầu sản xuất' },
      { value: 2011, isYear: true, label: 'Năm xây dựng nhà máy nhựa thông' },
      { value: 25000, suffix: ' tấn', label: 'Công suất mỗi năm' },
      { value: 6, label: 'Sản phẩm chính từ nhựa thông' },
    ],
    valuesTitle: 'Giá trị cốt lõi',
    valuesIntro: 'Những cam kết định hướng mọi hoạt động của chúng tôi',
    values: [
      { icon: 'FiShield', title: 'Chất lượng ổn định', description: 'Hệ thống máy móc hiện đại và kiểm soát sản xuất chặt chẽ, đảm bảo chất lượng đồng đều qua từng lô hàng.' },
      { icon: 'FiTrendingUp', title: 'Giá cả hợp lý', description: 'Chủ động nguồn nguyên liệu trong nước giúp chúng tôi cung cấp sản phẩm với giá cạnh tranh.' },
      { icon: 'FiHeart', title: 'Dịch vụ sau bán hàng', description: 'Đồng hành cùng khách hàng từ khâu tư vấn, giao hàng đến hỗ trợ sau bán.' },
    ],
    contactTitle: 'Thông tin liên hệ',
    contactSubtitle: 'Liên hệ với chúng tôi để được tư vấn sản phẩm và báo giá',
    contactLabels: {
      address: 'Địa chỉ',
      taxCode: 'Mã số thuế',
      phone: 'Điện thoại',
      fax: 'Fax',
      hotline: 'Hotline',
      email: 'Email',
      website: 'Website',
    },
    address: 'Đường số 7, Khu Công Nghiệp Nhơn Trạch II-Nhơn Phú, Thị Trấn Hiệp Phước, Huyện Nhơn Trạch, Tỉnh Đồng Nai',
    taxCode: '3602483670',
    phone: '028 3862 0025',
    fax: '028 3862 0027',
    hotlines: [
      { phone: '0907 776 779', email: 'sales@tungviet.com' },
      { phone: '0902 422 457', email: 'info@tungviet.com' },
    ],
    website: 'www.tungviet.com',
    ctaTitle: 'Cần báo giá hoặc tư vấn?',
    ctaButton: 'Gửi yêu cầu',
  },
  en: {
    seoTitle: 'About Us',
    seoDescription:
      'Tung Viet Chemical Joint Stock Company - producer of rosin, pine resin and pine-based chemical products in Vietnam.',
    hero: {
      badge: 'About us',
      title: 'Tung Viet Chemical Joint Stock Company',
      subtitle: 'In-depth processing of pine resin from domestic raw materials',
      slides: [
        {
          id: 'panorama',
          image: heroBanner,
          alt: 'Panorama of the Tung Viet factory in Nhon Trach II Industrial Park',
        },
        {
          id: 'production',
          image: heroBanner,
          alt: 'Pine resin processing production area',
        },
        {
          id: 'warehouse',
          image: heroBanner,
          alt: 'Raw material and finished goods warehouse',
        },
      ],
    },
    company: {
      eyebrow: 'Who we are',
      title: 'About the company',
      paragraphs: [
        'We began producing chemicals in 2007 with a team of experienced experts and engineers.',
        'In early 2011, to expand production, the Tung Viet Factory was newly built, specializing in pine resin processing.',
        'As a Vietnamese factory that processes crude domestic pine resin in depth, we produce pine-based products such as Rosin Modified Maleic Resin, Rosin Glycerin Ester, Road Marking Resin, Colophony, Pine Oil and more.',
      ],
      image: heroBanner,
      imageAlt: 'Tung Viet pine resin processing factory',
      extraImage: heroBanner,
      extraImageAlt: 'Overall view of the Tung Viet production site',
    },
    fields: {
      title: 'Field of activity',
      items: [
        {
          title: 'Research & Development',
          subtitle: 'Nghiên cứu & Phát triển',
          description:
            'Our experts continuously research, improve processes and develop modified pine resin lines that fit the needs of each industry.',
          image: heroBanner,
        },
        {
          title: 'Manufacturing',
          subtitle: 'Sản xuất',
          description:
            'We produce pine resin and modified resin for adhesives, coatings, inks, paper, rubber, pharmaceuticals, cosmetics and food additives.',
          image: heroBanner,
        },
        {
          title: 'Export',
          subtitle: 'Xuất khẩu',
          description:
            'Our products are exported to many international markets, meeting each customer’s quality standards and technical requirements.',
          image: heroBanner,
        },
      ],
    },
    historyBadge: 'History',
    historyTitle: 'Our history',
    historyImageLabel: 'Archive photo',
    history: [
      {
        year: '2011',
        title: 'Foundation',
        text: 'Began pine resin production.',
        image: null,
        imageAlt: 'Archive photo from the early days of Tung Viet',
      },
      {
        year: '2013',
        title: 'Expansion',
        text: 'Developed modified pine resin with a capacity of 10,000 tons per year.',
        image: null,
        imageAlt: 'Archive photo of the production expansion',
      },
      {
        year: '2016',
        title: 'Innovation',
        text: 'Invested in research and development for modified resin lines.',
        image: null,
        imageAlt: 'Archive photo of research and development activities',
      },
      {
        year: '2020',
        title: 'Going international',
        text: 'Expanded export markets and increased output by 20%.',
        image: null,
        imageAlt: 'Archive photo of exports to international markets',
      },
      {
        year: '2021',
        title: 'Capacity increase',
        text: 'Invested in a new production line, reaching 20,000 tons per year.',
        image: null,
        imageAlt: 'Archive photo of the new production line',
      },
      {
        year: '2025',
        title: 'Growth',
        text: 'Output reached 25,000 tons per year.',
        image: null,
        imageAlt: 'Archive photo of the Tung Viet factory in its growth phase',
      },
    ],
    factsTitle: 'Tung Viet to date',
    facts: [
      { value: 2007, isYear: true, label: 'Year production began' },
      { value: 2011, isYear: true, label: 'Year the pine resin factory was built' },
      { value: 25000, suffix: ' t', label: 'Tons of capacity per year' },
      { value: 6, label: 'Main pine resin products' },
    ],
    valuesTitle: 'Core values',
    valuesIntro: 'The commitments that guide everything we do',
    values: [
      { icon: 'FiShield', title: 'Stable quality', description: 'Modern machinery and strict production control keep quality consistent from batch to batch.' },
      { icon: 'FiTrendingUp', title: 'Fair pricing', description: 'Stable domestic raw material supply lets us offer competitive prices.' },
      { icon: 'FiHeart', title: 'After-sales service', description: 'We support customers from consultation and delivery through after-sales care.' },
    ],
    contactTitle: 'Contact information',
    contactSubtitle: 'Contact us for product consultation and quotations',
    contactLabels: {
      address: 'Address',
      taxCode: 'Tax code',
      phone: 'Phone',
      fax: 'Fax',
      hotline: 'Hotline',
      email: 'Email',
      website: 'Website',
    },
    address: 'Road No. 7, Nhon Trach II-Nhon Phu Industrial Park, Hiep Phuoc Town, Nhon Trach District, Dong Nai Province, Vietnam',
    taxCode: '3602483670',
    phone: '+84 28 3862 0025',
    fax: '+84 28 3862 0027',
    hotlines: [
      { phone: '0907 776 779', email: 'sales@tungviet.com' },
      { phone: '0902 422 457', email: 'info@tungviet.com' },
    ],
    website: 'www.tungviet.com',
    ctaTitle: 'Need a quote or advice?',
    ctaButton: 'Send a request',
  },
};
