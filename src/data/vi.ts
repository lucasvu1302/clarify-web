import { ECOSYSTEM_PROJECTS } from "./ecosystem";
import type { ProductConfig } from "./schema";

export const VI_CONFIG: ProductConfig = {
  locale: "vi",
  productName: "Clarify",
  version: "1.0.0",
  operatingSystem: "macOS 26.0+ (Tahoe)",
  // Flip to { status: "available", downloadUrl, githubUrl } (same in vi and en) once a signed build is public, and
  // rewrite labels.macRequirement and labels.bottomCtaSubtitle at the same time (validate.ts rejects coming-soon copy).
  release: { status: "coming-soon" },
  seoTitle: "Clarify cho macOS — Dọn rác, Bảo trì & Bản đồ dung lượng",
  seoDescription:
    "Ứng dụng Swift 6 gốc cho macOS 26+: quét tổng hợp Kiểm tra tổng thể, dọn cache Xcode & hệ thống an toàn qua Thùng rác, bảo mật Persistence và Bản đồ dung lượng.",
  labels: {
    navFeatures: "Tính năng",
    navSafety: "An toàn",
    navEcosystem: "Hệ sinh thái",
    navDownload: "Tải về macOS",
    heroEyebrow: "Swift 6 gốc · macOS 26 Tahoe · Song ngữ Việt – Anh",
    heroHeadline: "Giữ máy Mac sạch thoáng và minh bạch từng byte.",
    heroSubheadline:
      "Clarify kết hợp Kiểm tra tổng thể, dọn bộ đệm hệ thống & Xcode, kiểm tra Persistence bảo mật, Bản đồ dung lượng dạng bong bóng và bảng theo dõi Menu Bar trong một ứng dụng gốc siêu nhẹ, dưới 1% CPU khi nghỉ.",
    primaryCta: "Tải Clarify (.dmg)",
    comingSoonLabel: "Sắp ra mắt",
    skipToContentLabel: "Bỏ qua điều hướng",
    secondaryCta: "Khám phá 10 phân hệ",
    macRequirement:
      "Yêu cầu macOS 26.0 trở lên · Dự kiến phân phối trực tiếp ngoài kho ứng dụng · Không thu thập dữ liệu",
    featuresPageTitle: "Trọn bộ 10 phân hệ viết riêng cho máy Mac",
    featuresPageSubtitle:
      "Mỗi phân hệ trong Clarify đều đo đạc trực tiếp hệ thống tệp thật trên máy Mac, hiển thị rõ từng mục bạn chọn và ưu tiên đưa vào Thùng rác an toàn.",
    featuresSeoTitle: "Tính năng Clarify — 10 phân hệ dọn dẹp, bảo mật & dung lượng cho macOS",
    featuresSeoDescription:
      "Khám phá 10 phân hệ của Clarify trên macOS 26: Kiểm tra tổng thể, Dọn rác, Bảo mật, Bảo trì, Bản đồ dung lượng, Ứng dụng, Rà soát tệp và Tệp đám mây.",
    searchPlaceholder: "Tìm phân hệ (vd: DNS...)",
    resetFiltersLabel: "Đặt lại bộ lọc",
    emptySearchTitle: "Không tìm thấy phân hệ phù hợp",
    emptySearchDetail:
      "Hãy thử từ khoá khác hoặc chuyển bộ lọc về Tất cả để xem trọn bộ 10 phân hệ.",
    resultsCountTemplate: "Hiển thị {shown} / {total} phân hệ",
    categoryLabels: {
      all: "Tất cả",
      "smart-cleaning": "Dọn dẹp",
      "security-privacy": "Bảo mật & Riêng tư",
      "speed-storage": "Bảo trì & Dung lượng",
      "apps-companion": "Ứng dụng & Theo dõi",
    },
    openDetailLabel: "Xem chi tiết",
    quickPreviewLabel: "Xem nhanh",
    closeModalLabel: "Đóng",
    playShowcaseLabel: "Phát hoạt cảnh",
    pauseShowcaseLabel: "Tạm dừng hoạt cảnh",
    workflowSectionTitle: "Quy trình thực thi 4 bước minh bạch",
    specsSectionTitle: "Thông số kỹ thuật & Cơ chế nền tảng",
    safetyBadgeTitle: "Kiến trúc an toàn Trash-First",
    safetySectionTitle: "Đo đúng những gì dọn được — không bao giờ xoá mù.",
    safetySectionSubtitle:
      "Mọi thao tác dọn dẹp của Clarify đều đi qua lớp kiểm tra liên kết tượng trưng SafetyExclusionPolicy và chỉ tác động đúng các mục bạn đánh dấu.",
    safetyPillars: [
      {
        title: "Đưa vào Thùng rác, không xoá vĩnh viễn âm thầm",
        detail:
          "Các tệp bộ đệm, bản sao trùng lặp và tệp sót lại của ứng dụng được chuyển vào Thùng rác của macOS; Clarify không bao giờ tự ý làm rỗng Thùng rác.",
      },
      {
        title: "Tác vụ root qua một lần hỏi mật khẩu, hoặc trợ lý tuỳ chọn",
        detail:
          "Mục thuộc quyền root được chuyển vào Thùng rác sau một lần hỏi mật khẩu quản trị cho mỗi lượt thao tác. Trên bản có chữ ký và tài khoản quản trị, bạn có thể bật ClarifyHelper một lần thay cho hộp thoại: trợ lý root tuỳ chọn đăng ký qua SMAppService, được launchd khởi chạy khi Clarify cần quyền quản trị lần đầu.",
      },
      {
        title: "Hiệu năng Core Animation dưới 1% CPU khi đứng yên",
        detail:
          "Nền Ngọc Quang Học riêng từng trang, cụm thấu kính quang học trung tâm, màn quản lý kính tối và đồng hồ 3 vòng cung kết xuất từ lớp Retina 2x ở nhịp 30 FPS và tự dừng hẳn khi cửa sổ bị khuất.",
      },
    ],
    trustBadges: [
      { title: "Swift 6 Native", detail: "0 thư viện ngoài" },
      { title: "< 1% Idle CPU", detail: "Darwin · IOKit" },
      { title: "Trash-First", detail: "SafetyExclusionPolicy" },
      { title: "Universal · macOS 26", detail: "Apple Silicon & Intel" },
    ],
    helperCardDetail:
      "Trợ lý root tuỳ chọn đăng ký qua SMAppService, được launchd khởi chạy khi Clarify cần quyền quản trị lần đầu; kiểm tra chữ ký mã của ứng dụng gọi qua XPC và đưa đường dẫn quản trị vào Thùng rác thay vì xoá thẳng.",
    safetyMatrixTitle: "Ma trận bảo chứng an toàn hệ thống",
    safetyMatrixSubtitle:
      "Đối chiếu cụ thể cách Clarify bảo vệ dữ liệu người dùng và tài nguyên máy Mac trên từng bề mặt nhạy cảm.",
    safetyMatrixHeaders: {
      surface: "Bề mặt tác động",
      behavior: "Cách Clarify xử lý",
      guarantee: "Bảo chứng kỹ thuật",
    },
    faqSectionTitle: "Câu hỏi thường gặp về Clarify",
    faqSectionSubtitle:
      "Giải đáp chi tiết về cơ chế an toàn Thùng rác, quyền hạn trên macOS 26 Tahoe và hiệu năng thực tế.",
    architectureSectionTitle: "Chăm chút từ Clean Architecture đến từng khung hình 30 FPS",
    architectureSectionSubtitle:
      "Tách bạch 4 tầng ClarifyDomain, ClarifyData, ClarifyPresentation và ClarifyComposition qua 18 cổng giao tiếp trong Swift 6.",
    ecosystemSectionTitle: "Hệ sinh thái công cụ macOS của Lucas Vu",
    ecosystemSectionSubtitle:
      "Những tiện ích gốc được thiết kế đồng bộ về triết lý tốc độ, quyền riêng tư cục bộ và trải nghiệm thị giác kính mờ trên macOS 26.",
    bottomCtaTitle: "Sẵn sàng lấy lại hàng chục GB dung lượng trên máy Mac?",
    bottomCtaSubtitle:
      "Bản dựng độc lập cho macOS 26 Tahoe, hỗ trợ trọn vẹn tiếng Việt và tiếng Anh ngay trong phần Cài đặt, sắp ra mắt.",
    backToFeatures: "Quay lại danh mục tính năng",
    relatedFeaturesTitle: "Các phân hệ liên quan",
    notFoundTitle: "Không tìm thấy trang yêu cầu",
    notFoundDetail:
      "Đường dẫn bạn mở không tồn tại hoặc đã thay đổi. Bạn có thể quay về trang chủ hoặc mở danh mục 10 phân hệ của Clarify.",
    backHomeLabel: "Về trang chủ Clarify",
    footerNote:
      "Thiết kế & phát triển độc lập bằng Swift 6 cho macOS 26+. Quét và dọn dẹp chạy ngay trên máy của bạn; kiểm tra cập nhật ứng dụng hỏi Mac App Store và nguồn cập nhật của từng ứng dụng.",
  },
  safetyMatrix: [
    {
      surface: "Xoá bộ đệm, tệp trùng lặp & tệp sót lại của ứng dụng",
      behavior: "Chuyển qua FileManager.trashItem sau khi phân giải liên kết tượng trưng",
      guarantee: "SafetyExclusionPolicy chặn đường dẫn hệ thống; không bao giờ tự dọn rỗng Thùng rác",
    },
    {
      surface: "Cắt gọn Extra Binaries đa kiến trúc",
      behavior: "Tạo bản sao tạm bằng ditto --arch và kiểm tra chữ ký codesign trước khi thay thế",
      guarantee: "Giữ nguyên ứng dụng đang mở, ứng dụng dùng chung toàn hệ thống hoặc bản sao lỗi chữ ký",
    },
    {
      surface: "Dọn dấu vết Google Chrome & nén chỉ mục Mail",
      behavior: "Nhắc đóng ứng dụng an toàn trước khi thao tác; sao lưu History DB vào Thùng rác trước",
      guarantee: "Tự động bỏ qua kèm thông báo rõ ràng nếu trình duyệt Chrome hoặc Mail vẫn đang mở",
    },
    {
      surface: "Quyền quản trị & theo dõi phần cứng Menu Bar",
      behavior: "Mỗi lượt thao tác cần root hỏi mật khẩu quản trị một lần; bản có chữ ký trên tài khoản quản trị có thể bật trợ lý ClarifyHelper (SMAppService, Stage-to-Trash) thay cho hộp thoại",
      guarantee: "ClarifyHelper chỉ nhận bản Clarify có chữ ký do tài khoản quản trị chạy; 0% CPU khi đóng bảng Menu Bar; không có phân tích hay telemetry",
    },
  ],
  faqs: [
    {
      question: "Clarify có tự động xoá vĩnh viễn tệp hoặc dọn rỗng Thùng rác không?",
      answer:
        "Không. Mọi thao tác dọn rác, gỡ tệp trùng lặp và xoá tệp sót lại đều đưa tệp vào Thùng rác của macOS và chỉ thực hiện trên những mục bạn đánh dấu. Thùng rác không bao giờ bị tự đánh dấu hay tự làm rỗng; bạn có thể kiểm tra dung lượng và bấm mở trực tiếp trong Finder.",
    },
    {
      question: "Clarify xử lý các tác vụ cần quyền quản trị viên trên macOS như thế nào?",
      answer:
        "Clarify không chạy bất kỳ dịch vụ quét ngầm 24/7 nào. Gỡ mục thuộc quyền root hay chạy tác vụ bảo trì sẽ hỏi mật khẩu quản trị một lần cho mỗi lượt thao tác. Trên bản có chữ ký và tài khoản quản trị, bạn có thể bật ClarifyHelper một lần trong Cài đặt › Quyền thay cho hộp thoại: trợ lý root tuỳ chọn đăng ký qua SMAppService, được launchd khởi chạy khi Clarify cần quyền quản trị lần đầu, giúp dời bộ đệm và plist hệ thống thuộc quyền root vào Thùng rác cá nhân mà không hỏi mật khẩu. Khi trợ lý chưa bật hoặc không dùng được, Clarify quay về hộp thoại mật khẩu quản trị.",
    },
    {
      question: "Vì sao Clarify cần Toàn quyền ổ đĩa (Full Disk Access) trên macOS 26 Tahoe?",
      answer:
        "macOS bảo vệ các thư mục như Safari, Mail, cơ sở dữ liệu quyền TCC (để liệt kê ứng dụng dùng Camera & Micro) và một số vùng bộ đệm trong Library. Khi được cấp Toàn quyền ổ đĩa trong Cài đặt hệ thống, Clarify mới đo đạc chính xác các khu vực này; ứng dụng chỉ kiểm tra trạng thái quyền ở luồng nền khi cửa sổ Cài đặt đang mở.",
    },
    {
      question: "Tính năng cắt gọn Extra Binaries có làm hỏng chữ ký số của ứng dụng không?",
      answer:
        "Clarify luôn lược bỏ kiến trúc chip thừa trên một bản sao riêng trước, kiểm tra chữ ký số hợp lệ trên bản sao đó rồi mới đưa bản gốc vào Thùng rác. Nếu ứng dụng đang chạy, được cài đặt cho mọi người dùng hoặc bản sao không vượt qua kiểm tra chữ ký, Clarify giữ nguyên ứng dụng ban đầu và ghi rõ lý do dưới dòng đó.",
    },
    {
      question: "Nền màu động từng trang, thấu kính quang học và thanh Menu Bar có gây tốn pin MacBook không?",
      answer:
        "Không. Nền Ngọc Quang Học riêng từng trang, cụm thấu kính quang học Retina 2x và đồng hồ 3 vòng cung ở Theo dõi trực tiếp chạy bằng Core Animation ưu tiên 30 FPS, giữ dưới 1% CPU khi hiển thị tĩnh và giảm về 0% ngay khi cửa sổ bị che khuất hoặc đóng bảng Menu Bar.",
    },
    {
      question: "Làm sao để chuyển đổi giữa Tiếng Việt và Tiếng Anh trong ứng dụng?",
      answer:
        "Bạn có thể giữ chế độ theo ngôn ngữ hệ thống macOS hoặc mở Cài đặt › Chung › Ngôn ngữ để chọn Tiếng Việt hoặc English; ứng dụng tích hợp sẵn 100% danh mục chuỗi dịch gốc và đề xuất khởi động lại nhanh để áp dụng ngay.",
    },
  ],
  features: [
    {
      slug: "checkup",
      category: "smart-cleaning",
      tileLayout: "wide-link",
      iconName: "sparkles",
      badge: "5 trong 1 · Tổng hợp",
      title: "Kiểm tra tổng thể",
      shortDescription:
        "Một lượt quét xuyên suốt Dọn rác, Bảo mật, Bảo trì, Ứng dụng và Rà soát tệp; xem lại từng hạng mục và dọn ngay các mục an toàn đã chọn.",
      seoTitle: "Kiểm tra tổng thể trong Clarify — Quét 5 trong 1 & dọn dẹp an toàn trên macOS",
      seoDescription:
        "Quét lần lượt rác, bảo mật, bảo trì, cập nhật ứng dụng và tệp cần xem lại trên macOS 26 bằng quy trình Kiểm tra tổng thể một chạm của Clarify.",
      heroLead:
        "Thay vì mở lẻ từng công cụ mỗi tuần, Kiểm tra tổng thể chạy lần lượt 5 bộ quét cốt lõi trong một lượt, đối chiếu danh sách bỏ qua một lần cho mỗi chặng và tóm tắt rõ dung lượng thu hồi được.",
      highlights: [
        {
          title: "Quét 5 phân hệ trong một luồng duy nhất",
          detail:
            "Tổng hợp kết quả từ Dọn rác, Bảo mật, Bảo trì, Ứng dụng và Rà soát tệp thành bảng thẻ Bento trực quan.",
        },
        {
          title: "Chỉ đánh dấu sẵn những mục rác độc lập, an toàn",
          detail:
            "Bạn toàn quyền mở phần Xem lại của từng thẻ để chọn hoặc bỏ chọn từng tệp trước khi bấm Chạy.",
        },
        {
          title: "Tôn trọng tuyệt đối Danh sách bỏ qua",
          detail:
            "Đọc danh sách bỏ qua một lần cho mỗi chặng quét và tự động bỏ qua mọi tệp nằm trong thư mục bạn đã ghim giữ lại.",
        },
      ],
      steps: [
        {
          title: "1. Khởi chạy vòng quét hợp nhất",
          detail: "Bấm Quét (hoặc ⌘⏎) trên thanh hành động ActionCapsuleBar nằm gọn trong cửa sổ để chạy lần lượt 5 bộ quét ngoài luồng chính.",
        },
        {
          title: "2. Lọc qua danh sách bỏ qua & chính sách an toàn",
          detail: "Mỗi chặng nạp danh sách bỏ qua một lần và loại trừ ngay các đường dẫn con được bảo vệ.",
        },
        {
          title: "3. Duyệt chi tiết trên bảng thẻ Bento",
          detail: "Mở ngăn Xem lại của từng trụ cột để kiểm tra kích thước thật và tuỳ chỉnh dấu chọn.",
        },
        {
          title: "4. Dọn sạch qua Thùng rác & tổng kết",
          detail: "Bấm Chạy để đưa đúng các mục rác đang được chọn vào Thùng rác và xem thống kê hoàn tất.",
        },
      ],
      specs: [
        { label: "Điều phối nghiệp vụ", value: "CheckupUseCase (ClarifyDomain)" },
        { label: "Số cổng tích hợp", value: "5 cổng quét + Settings + Sound" },
        { label: "Cơ chế lọc bỏ qua", value: "Khớp đường dẫn chuẩn hoá & thư mục con" },
        { label: "Tải CPU khi hiển thị tĩnh", value: "< 1% trên Apple Silicon" },
      ],
      safetyNote:
        "Nút Chạy chỉ chuyển các mục rác được đánh dấu vào Thùng rác và báo cáo chính xác số lượng đã dọn.",
      metrics: [
        { label: "Trụ cột quét", value: "5 phân hệ" },
        { label: "CPU khi nghỉ", value: "< 1%" },
        { label: "Cơ chế xoá", value: "Thùng rác" },
      ],
    },
    {
      slug: "junk-sweep",
      category: "smart-cleaning",
      tileLayout: "wide-link",
      iconName: "trash-2",
      badge: "Cleanup · Xcode & AI Cache",
      title: "Dọn rác",
      shortDescription:
        "Thu hồi bộ đệm người dùng, nhật ký hệ thống, Xcode DerivedData, cache coresymbolicationd và cắt mã nhị phân thừa của kiến trúc vi xử lý khác.",
      seoTitle: "Dọn rác — Dọn bộ đệm macOS, Xcode & Extra Binaries an toàn",
      seoDescription:
        "Giải phóng hàng chục GB từ cache người dùng, Xcode DerivedData, coresymbolicationd và cắt mã nhị phân kiến trúc thừa có kiểm tra chữ ký số trên macOS.",
      heroLead:
        "Được thiết kế cho cả người dùng phổ thông lẫn lập trình viên macOS, phân hệ Dọn dẹp bóc tách rõ từng nhóm bộ đệm để bạn thu hồi dung lượng lớn mà không chạm tới dữ liệu làm việc.",
      highlights: [
        {
          title: "Dọn cache coresymbolicationd bị phình to",
          detail:
            "Đo chính xác bộ đệm ký hiệu hệ thống (thường chiếm nhiều GB), hỏi mật khẩu quản trị đúng một lần khi dọn để đưa vào Thùng rác và khởi động lại tiến trình sạch sẽ.",
        },
        {
          title: "Cắt gọn Extra Binaries có kiểm tra chữ ký",
          detail:
            "Tạo bản sao ứng dụng đã lược bỏ mã của kiến trúc chip khác, xác thực chữ ký số hợp lệ rồi mới chuyển bản gốc vào Thùng rác; ứng dụng đang mở được giữ nguyên kèm lý do rõ ràng.",
        },
        {
          title: "Làm sạch Xcode DerivedData, nhật ký & tệp AI",
          detail:
            "Nhận diện nhanh tạo phẩm biên dịch Xcode, bộ đệm trình mô phỏng, tệp tải dở dang và xem dung lượng Thùng rác để mở trực tiếp trong Finder.",
        },
      ],
      steps: [
        {
          title: "1. Đo lường bộ đệm người dùng & hệ thống",
          detail: "Quét ~/Library/Caches, Logs, Xcode DerivedData, cache ký hiệu và các gói ứng dụng đa kiến trúc.",
        },
        {
          title: "2. Kiểm tra điều kiện cắt gọn nhị phân",
          detail: "Xác định các ứng dụng chứa lát mã x86_64/arm64 dư thừa mà không phải ứng dụng hệ thống hay đang mở.",
        },
        {
          title: "3. Xác thực chữ ký bản sao an toàn",
          detail: "Chạy ditto --arch trên bản sao tạm và kiểm chứng codesign trước khi thay thế bản gốc.",
        },
        {
          title: "4. Thu hồi vào Thùng rác với 1 lần xác thực",
          detail: "Gom thao tác dọn cache coresymbolicationd vào một lần hỏi mật khẩu duy nhất và báo cáo kết quả từng tệp.",
        },
      ],
      specs: [
        { label: "Cắt lát kiến trúc", value: "ditto --arch + kiểm tra codesign" },
        { label: "Bộ đệm ký hiệu", value: "ClarifyHelper Stage-to-Trash / Admin fallback" },
        { label: "Nhóm bộ đệm hỗ trợ", value: "User Caches · Logs · Xcode · tệp AI" },
        { label: "Xử lý Thùng rác", value: "Chỉ đo dung lượng & mở qua Finder" },
      ],
      safetyNote:
        "Clarify không bao giờ tự đánh dấu hay tự làm rỗng Thùng rác; mọi ứng dụng hệ thống dùng chung hoặc sai chữ ký sau khi cắt gọn đều được giữ nguyên.",
      metrics: [
        { label: "Kiểm tra chữ ký", value: "Tự động" },
        { label: "Hỏi quyền quản trị", value: "Tối đa 1 lần" },
        { label: "Thùng rác", value: "Mở qua Finder" },
      ],
    },
    {
      slug: "security",
      category: "security-privacy",
      tileLayout: "wide-link",
      iconName: "shield-check",
      badge: "Bảo mật & Quyền riêng tư",
      title: "Bảo mật",
      shortDescription:
        "Quét LaunchAgents, LaunchDaemons, LoginItems và tiện ích mở rộng trình duyệt; liệt kê ứng dụng dùng Camera/Mic và dọn dấu vết riêng tư của Chrome.",
      seoTitle: "Bảo mật trong Clarify — Quét Persistence, quyền Camera/Mic & dấu vết Chrome",
      seoDescription:
        "Kiểm tra LaunchAgents, LaunchDaemons, tiện ích mở rộng trình duyệt, danh sách ứng dụng được cấp quyền Camera/Mic và dọn cookie cùng lịch sử tải Chrome.",
      heroLead:
        "Giúp bạn nhìn thấu những thành phần tự khởi động ngầm trên máy Mac, các ứng dụng đang nắm quyền phần cứng nhạy cảm và dấu vết trình duyệt chỉ trong một màn hình tổng quan.",
      highlights: [
        {
          title: "Gỡ bỏ Persistence đáng ngờ không phá hỏng ứng dụng",
          detail:
            "Khi gỡ một LaunchAgent hoặc LaunchDaemon, Clarify chuyển tệp cấu hình plist vào Thùng rác thay vì xoá mù tệp thực thi gốc, và gỡ nguyên thư mục tiện ích mở rộng Chrome.",
        },
        {
          title: "Dọn dấu vết riêng tư Google Chrome & Recent Items",
          detail:
            "Nhắc đóng Chrome an toàn khi đang quét để có thể đưa cơ sở dữ liệu cookie vào Thùng rác và xoá danh sách lịch sử tải xuống sau khi đã sao lưu bản gốc vào Thùng rác.",
        },
        {
          title: "Minh bạch quyền truy cập Camera và Micro",
          detail:
            "Đọc danh sách các ứng dụng thực sự được macOS cho phép sử dụng máy ảnh và micro để bạn rà soát nhanh quyền riêng tư.",
        },
      ],
      steps: [
        {
          title: "1. Rà soát Persistence & nhắc đóng Chrome",
          detail: "Kiểm tra LaunchAgents, Daemons, LoginItems, tiện ích mở rộng và nhắc đóng Chrome trước khi dọn nếu đang mở.",
        },
        {
          title: "2. Đọc quyền Camera/Mic & dấu vết riêng tư",
          detail: "Tổng hợp các ứng dụng được phép truy cập phần cứng cùng số mục cookie, lịch sử tải và Recent Items.",
        },
        {
          title: "3. Chọn các mục cần gỡ hoặc làm sạch",
          detail: "Xem rõ đường dẫn plist, mã tiện ích mở rộng và các mục riêng tư theo từng thẻ.",
        },
        {
          title: "4. Gỡ an toàn qua Thùng rác kèm sao lưu",
          detail: "Đưa plist/extension/cookie vào Thùng rác và chỉ dọn lịch sử tải Chrome sau khi bản sao History đã nằm trong Thùng rác.",
        },
      ],
      specs: [
        { label: "Bề mặt Persistence", value: "LaunchAgents · LaunchDaemons · Extensions" },
        { label: "Rà soát quyền TCC", value: "Ứng dụng được phép dùng Camera & Micro" },
        { label: "Bảo vệ dữ liệu Chrome", value: "Sao lưu History vào Trash trước khi xoá dòng" },
        { label: "Chính sách gỡ mối nguy", value: "ThreatRemovalPolicy bảo vệ /Applications" },
      ],
      safetyNote:
        "Các tệp nằm trong thư mục Applications hoặc tệp được bảo vệ luôn được giữ nguyên kèm lời giải thích cụ thể dưới từng dòng.",
      metrics: [
        { label: "Bề mặt kiểm tra", value: "Agents · Extensions" },
        { label: "Quyền phần cứng", value: "Camera & Mic" },
        { label: "Lịch sử tải Chrome", value: "Sao lưu trước" },
      ],
    },
    {
      slug: "upkeep",
      category: "speed-storage",
      tileLayout: "wide-link",
      iconName: "gauge",
      badge: "Bảo trì · Startup · Extensions",
      title: "Bảo trì",
      shortDescription:
        "Thực thi bảo trì chuẩn macOS, bật tắt trực tiếp dịch vụ khởi động qua launchctl với nhận diện chủ sở hữu 4 tầng và quản lý 5 nhóm Phần mở rộng.",
      seoTitle: "Bảo trì trong Clarify — Bảo trì DNS/Spotlight, Startup launchctl & Extensions",
      seoDescription:
        "Bảo trì macOS 26: làm mới DNS, lập lại chỉ mục Spotlight phân vùng Data, nén Mail, bật tắt dịch vụ khởi động trực tiếp qua launchctl và gỡ Phần mở rộng.",
      heroLead:
        "Kết hợp các lệnh bảo trì có kiểm chứng trạng thái thực tế với trình điều khiển dịch vụ nền launchctl và bộ dọn 5 nhóm Phần mở rộng hệ thống.",
      highlights: [
        {
          title: "Đánh lại chỉ mục Spotlight phân vùng Data & nén Mail an toàn",
          detail:
            "Làm mới chỉ mục trên /System/Volumes/Data có xác nhận mốc thời gian mới và kiểm tra kép ứng dụng Mail trước khi chạy SQLite VACUUM.",
        },
        {
          title: "Bật tắt trực tiếp mục khởi động qua launchctl & phát hiện mồ côi",
          detail:
            "Đọc trạng thái thực tế từ launchctl print-disabled, truy vết chủ sở hữu 4 tầng, bật tắt ngay trên dòng và dời dịch vụ hệ thống qua vùng đệm vào Thùng rác.",
        },
        {
          title: "Quản lý & gỡ an toàn 5 nhóm Phần mở rộng (Extensions)",
          detail:
            "Quét Preference Panes, Quick Look, Spotlight Importers, Screen Savers và Audio Plug-Ins trên cả thư mục cá nhân lẫn /Library.",
        },
      ],
      steps: [
        {
          title: "1. Quét tác vụ bảo trì, launchctl & Phần mở rộng",
          detail: "Đọc trạng thái launchctl print-disabled, phân loại chủ sở hữu 4 tầng và đo kích thước 5 nhóm Plug-Ins.",
        },
        {
          title: "2. Bật tắt dịch vụ khởi động hoặc nhắc đóng Mail",
          detail: "Chuyển công tắc enable/disable trực tiếp cho dịch vụ nền và nhắc thoát Mail lịch sự trước khi nén chỉ mục.",
        },
        {
          title: "3. Thực thi bảo trì & dời mục chọn vào Thùng rác",
          detail: "Chạy lệnh DNS, Spotlight, VACUUM hoặc dời plist hệ thống và Phần mở rộng qua ClarifyHelper / Admin fallback.",
        },
        {
          title: "4. Xác nhận mốc chỉ mục & cập nhật trạng thái",
          detail: "Đối chiếu thời gian cơ sở mới của Spotlight phân vùng Data và làm mới danh sách tức thì.",
        },
      ],
      specs: [
        { label: "Đích lập chỉ mục Spotlight", value: "/System/Volumes/Data (macOS 26)" },
        { label: "Điều khiển khởi động", value: "launchctl enable/disable + chủ sở hữu 4 tầng" },
        { label: "Quản lý Phần mở rộng", value: "5 nhóm Plug-Ins người dùng & /Library" },
        { label: "Tối ưu cơ sở dữ liệu thư", value: "SQLite VACUUM có kiểm tra kép Mail" },
      ],
      safetyNote:
        "Dịch vụ mang tiền tố hệ điều hành luôn được bảo vệ; thao tác hệ thống đi qua ClarifyHelper Stage-to-Trash hoặc hỏi mật khẩu một lần và giữ nguyên Mail khi đang mở.",
      metrics: [
        { label: "Spotlight macOS 26", value: "Data Volume" },
        { label: "Dịch vụ nền", value: "Bật/tắt launchctl" },
        { label: "Phần mở rộng", value: "5 nhóm Plug-In" },
      ],
    },
    {
      slug: "storage-map",
      category: "speed-storage",
      tileLayout: "standard-link",
      iconName: "orbit",
      badge: "Bản đồ bong bóng · Đa luồng",
      title: "Bản đồ dung lượng",
      shortDescription:
        "Trực quan hoá dung lượng ổ cứng APFS bằng bản đồ bong bóng tương tác đồng bộ với cây thư mục, quét đa luồng tốc độ cao và mở sâu tới mọi cấp.",
      seoTitle: "Bản đồ dung lượng trong Clarify — Bản đồ bong bóng ổ đĩa APFS",
      seoDescription:
        "Khám phá ngay thư mục nào đang chiếm ổ cứng máy Mac qua Bản đồ dung lượng: bản đồ bong bóng tương tác, quét đa luồng getattrlistbulk siêu tốc của Clarify.",
      heroLead:
        "Biến hàng trăm nghìn tệp trên ổ đĩa thành bản đồ vũ trụ trực quan, nơi kích thước mỗi bong bóng phản ánh chính xác dung lượng thực tế để bạn đi sâu vào bất kỳ nhánh thư mục nào.",
      highlights: [
        {
          title: "Quét hệ thống tệp đa luồng bằng lời gọi cấp thấp",
          detail:
            "Đọc siêu dữ liệu thư mục song song với bộ gộp tiến độ thông minh, dựng cây 10.000 tệp thử nghiệm chỉ trong khoảng 68 mili-giây.",
        },
        {
          title: "Gom cụm Smaller items và nạp theo nhu cầu khi mở sâu",
          detail:
            "Giữ bản đồ luôn thoáng mắt bằng cách gom các mục nhỏ thành cụm có thể bấm mở tiếp, đồng thời nạp thư mục con tức thì tới độ sâu bất kỳ.",
        },
        {
          title: "Đồng bộ rê chuột hai chiều giữa danh sách và bong bóng",
          detail:
            "Rê chuột trên cây thư mục sẽ làm sáng bong bóng tương ứng và ngược lại, giúp chọn xoá vào Thùng rác chính xác tuyệt đối.",
        },
      ],
      steps: [
        {
          title: "1. Chọn thư mục gốc hoặc phân vùng cần soi",
          detail: "Khởi động các luồng đọc siêu dữ liệu song song bằng getattrlistbulk(2) và giải phóng bản đồ cũ ngay lập tức.",
        },
        {
          title: "2. Gom nhóm thông minh & dựng bố cục bong bóng",
          detail: "Sắp xếp kích thước một lần cho mỗi thư mục và gom các nhánh nhỏ vào cụm Smaller items có thể mở tiếp.",
        },
        {
          title: "3. Điều hướng sâu không giới hạn tầng",
          detail: "Bấm vào bất kỳ bong bóng hoặc dòng thư mục nào để nạp nhánh con bên dưới tức thì theo nhu cầu.",
        },
        {
          title: "4. Đánh dấu & chuyển mục nặng vào Thùng rác",
          detail: "Kiểm tra kích thước cộng dồn theo thời gian thực và đưa các mục đã chọn vào Thùng rác an toàn.",
        },
      ],
      specs: [
        { label: "Nhân đọc siêu dữ liệu", value: "getattrlistbulk(2) đa luồng" },
        { label: "Tốc độ dựng cây 10k tệp", value: "~68 ms (nhanh gấp 16 lần)" },
        { label: "Quản lý tiến độ quét", value: "Gộp bản tin tiến độ chống nghẽn UI" },
        { label: "Chính sách khoá chọn", value: "StorageMapSelectionPolicy + SafetyExclusion" },
      ],
      safetyNote:
        "Các thư mục cốt lõi của hệ điều hành được khoá bảo vệ bằng SafetyExclusionPolicy để ngăn chọn nhầm.",
      metrics: [
        { label: "10.000 tệp mẫu", value: "~68 ms" },
        { label: "Độ sâu thư mục", value: "Không giới hạn" },
        { label: "Hiển thị", value: "Cây + Bong bóng" },
      ],
    },
    {
      slug: "apps",
      category: "apps-companion",
      tileLayout: "standard-link",
      iconName: "layout-grid",
      badge: "Uninstaller · Reset · Default Apps",
      title: "Ứng dụng",
      shortDescription:
        "Gỡ cài đặt sâu qua 14 vùng hệ thống, Đặt lại ứng dụng, Chế độ chuyên sâu NestedSelection, bảng nổi nhắc dọn tệp sót lại khi kéo app vào Thùng rác, Cập nhật và Ứng dụng mặc định.",
      seoTitle: "Ứng dụng trong Clarify — Gỡ sạch 14 vùng, Đặt lại App, Leftovers & Updater",
      seoDescription:
        "Gỡ sạch ứng dụng qua 14 vùng hệ thống, Đặt lại ứng dụng, Chế độ chuyên sâu, tự nhắc dọn tệp sót lại khi kéo app vào Thùng rác và kiểm tra cập nhật.",
      heroLead:
        "Hợp nhất trọn vẹn sức mạnh gỡ cài đặt chuyên sâu: truy vết 14 nhóm tệp dịch vụ, nhắc thoát tiến trình đang chạy lịch sự, Đặt lại ứng dụng giữ nguyên gói chính và tự nhắc dọn tệp sót lại ngay khi bạn kéo app vào Thùng rác.",
      highlights: [
        {
          title: "Quét 14 vùng hệ thống, Đặt lại ứng dụng & Chế độ chuyên sâu",
          detail:
            "Bao phủ thư mục người dùng, /Library, /Users/Shared, biên nhận cài đặt và liên kết CLI; hỗ trợ Đặt lại ứng dụng (giữ tuỳ chọn cấu hình) và duyệt cây thư mục con bằng NestedSelection.",
        },
        {
          title: "Bảng nổi Thùng rác không xâm lấn & kéo thả gói .app",
          detail:
            "Khi Clarify đang mở, ứng dụng theo dõi ~/.Trash bằng FSEvents; khi bạn kéo một app vào Thùng rác trong Finder, bảng nổi liệt kê tệp sót lại tìm thấy trong thư mục cá nhân kèm ô đánh dấu, chỉ chuyển các mục đang được đánh dấu vào Thùng rác và tự đóng sau 25 giây. Bạn cũng có thể kéo thẳng gói .app vào Trình gỡ cài đặt.",
        },
        {
          title: "Cập nhật Sparkle an toàn, Bỏ qua phiên bản & Ứng dụng mặc định",
          detail:
            "Kiểm tra 6 luồng cập nhật có lọc kênh ổn định, cho phép bỏ qua phiên bản chỉ định và đổi nhanh Ứng dụng mặc định cho 5 vai trò phổ biến.",
        },
      ],
      steps: [
        {
          title: "1. Lập danh mục ứng dụng & khớp tiến trình đang mở",
          detail: "Quét gói ứng dụng, biên nhận pkgutil và khớp chính xác tiến trình phụ qua AppProcessMatch.",
        },
        {
          title: "2. Truy vết 14 nhóm tệp dịch vụ & tệp sót lại mồ côi",
          detail: "Phân loại Containers, Group Containers, LaunchDaemons, /Users/Shared và kiểm tra gói dùng chung.",
        },
        {
          title: "3. Chọn Gỡ cài đặt, Đặt lại ứng dụng hoặc Ứng dụng mặc định",
          detail: "Bật Chế độ chuyên sâu để chọn từng nhánh con, bỏ qua bản cập nhật chưa muốn nâng hoặc đổi Ứng dụng mặc định.",
        },
        {
          title: "4. Nhắc thoát lịch sự & dời sạch vào Thùng rác",
          detail: "Đóng nhẹ nhàng ứng dụng đang chạy rồi chuyển các thành phần đã chọn qua vùng đệm vào Thùng rác.",
        },
      ],
      specs: [
        { label: "Phạm vi tệp dịch vụ", value: "14 vị trí (~/Library · /Library · Receipts · CLI)" },
        { label: "Chế độ chọn lọc", value: "Đặt lại ứng dụng + NestedSelection 3 trạng thái" },
        { label: "Theo dõi Thùng rác", value: "FSEvents + bảng nổi NSPanel (0 thông báo hệ thống)" },
        { label: "Cập nhật & Mặc định", value: "6 luồng Sparkle Appcast + 5 vai trò Default Apps" },
      ],
      safetyNote:
        "Các nhóm dữ liệu dùng chung nhiều ứng dụng không bao giờ bị tự đánh dấu khi Đặt lại ứng dụng, và bảng nổi Thùng rác tự bỏ qua nếu vẫn còn bản sao khác của app trên máy.",
      metrics: [
        { label: "Vùng quét dịch vụ", value: "14 vị trí" },
        { label: "Kiểm tra Update", value: "6 luồng song song" },
        { label: "Ứng dụng mặc định", value: "5 vai trò" },
      ],
    },
    {
      slug: "file-review",
      category: "smart-cleaning",
      tileLayout: "standard-link",
      iconName: "layers",
      badge: "SHA-256 · Ảnh gần giống · Bộ cài",
      title: "Rà soát tệp",
      shortDescription:
        "Phát hiện tệp lớn lâu chưa mở (trên 50 MB và chưa mở một năm, hoặc trên 20 MB khi không tệp nào đủ cũ), tệp trùng lặp khớp mã băm SHA-256, nhóm ảnh chụp gần giống và các bộ cài DMG, PKG, ISO bỏ quên.",
      seoTitle: "Rà soát tệp trong Clarify — Tìm tệp trùng lặp SHA-256, ảnh gần giống & file nặng",
      seoDescription:
        "Tìm nhanh tệp lớn lâu chưa mở, nhóm tệp trùng lặp bằng mã băm SHA-256, ảnh chụp gần giống và bộ cài đặt DMG/PKG/ISO còn sót trên máy Mac.",
      heroLead:
        "Giải quyết những tệp ngốn dung lượng âm thầm nhất trong thư mục cá nhân và Downloads với tốc độ cuộn mượt mà ngay cả khi xem hàng trăm ảnh xem trước.",
      highlights: [
        {
          title: "Đối chiếu trùng lặp chính xác bằng SHA-256",
          detail:
            "Chỉ đọc sâu các gói ứng dụng khi có tên trùng lặp, giúp bỏ qua việc duyệt từng tệp bên trong những ứng dụng lớn đơn lẻ như Xcode.",
        },
        {
          title: "Nhóm ảnh gần giống kèm bộ nhớ đệm ảnh thu nhỏ thông minh",
          detail:
            "Giải mã ảnh xem trước một lần mỗi lượt quét (tối đa 256 MB và tự nhường RAM khi macOS cần), giúp rê chuột và đánh dấu tệp không giật khung hình.",
        },
        {
          title: "Thu gom bộ cài đặt đĩa ảo đã cài xong",
          detail:
            "Liệt kê gọn các tệp DMG, PKG và ISO còn nằm lại sau khi bạn đã chép ứng dụng vào máy.",
        },
      ],
      steps: [
        {
          title: "1. Phân loại theo kích thước, tuổi tệp & định dạng",
          detail: "Lọc tệp > 50 MB chưa mở hơn 1 năm (không có tệp nào đủ cũ thì lấy mọi tệp > 20 MB), các bộ cài DMG/PKG/ISO và nhóm ứng viên trùng kích thước.",
        },
        {
          title: "2. Băm SHA-256 & gom cụm ảnh chụp liên tiếp",
          detail: "Tính dấu vân tay SHA-256 cho tệp trùng kích thước và gom ảnh theo thư mục, gốc tên tệp cùng mốc chụp.",
        },
        {
          title: "3. Xem trước ảnh mượt mà trên bảng phân loại",
          detail: "Duyệt ảnh thu nhỏ từ bộ đệm 256 MB mà không giải mã lại tệp khi di chuột qua từng dòng.",
        },
        {
          title: "4. Giữ bản tốt nhất & đưa bản dư vào Thùng rác",
          detail: "Kiểm tra đường dẫn đầy đủ từng tệp trước khi chuyển các bản sao dư thừa vào Thùng rác.",
        },
      ],
      specs: [
        { label: "Xác thực trùng lặp", value: "Mã băm mật mã SHA-256" },
        { label: "Ngưỡng tệp lớn & cũ", value: "> 50 MB · hơn 1 năm chưa mở; nếu không có thì mọi tệp > 20 MB" },
        { label: "Giới hạn đệm ảnh thu nhỏ", value: "256 MB (tự giải phóng khi thiếu RAM)" },
        { label: "Tối ưu gói .app lớn", value: "Bỏ qua duyệt sâu khi không trùng tên" },
      ],
      safetyNote:
        "Bạn luôn xem được đường dẫn gốc của từng bản sao trước khi quyết định chuyển bản dư thừa vào Thùng rác.",
      metrics: [
        { label: "Ngưỡng tệp lớn", value: "> 50 MB (dự phòng 20 MB)" },
        { label: "Thuật toán khớp", value: "SHA-256" },
        { label: "Đệm ảnh xem trước", value: "Tối đa 256 MB" },
      ],
    },
    {
      slug: "cloud-files",
      category: "speed-storage",
      tileLayout: "quick-modal",
      iconName: "cloud",
      badge: "iCloud Drive & Cloud Sync",
      title: "Tệp đám mây",
      shortDescription:
        "Liệt kê 50 tệp đã tải về lớn nhất trong iCloud Drive và các thư mục đám mây để giải phóng bộ nhớ máy mà vẫn giữ nguyên bản gốc trên mây.",
      seoTitle: "Tệp đám mây trong Clarify — Giải phóng dung lượng cục bộ iCloud Drive an toàn",
      seoDescription:
        "Tìm các tệp đã tải về lớn nhất trong iCloud Drive và thư mục đám mây trên macOS để gỡ bản đệm cục bộ (Unsync) mà không làm mất tệp trên đám mây.",
      heroLead:
        "Khi các thư mục đồng bộ đám mây âm thầm lấp đầy SSD, Tệp đám mây bỏ qua tệp chưa tải về và liệt kê những bản sao cục bộ lớn nhất nó tìm thấy.",
      highlights: [
        {
          title: "50 tệp đã tải về lớn nhất",
          detail:
            "Duyệt 4.000 mục đầu của iCloud Drive và của từng thư mục đám mây, giữ các tệp đã tải về trên 50 KB và xếp theo kích thước tệp, để mọi tệp trong danh sách đều giải phóng dung lượng khi bỏ đồng bộ.",
        },
        {
          title: "Gỡ lưu trữ cục bộ (Unsync) không mất dữ liệu",
          detail:
            "Giải phóng không gian đĩa trên Mac trong khi tệp vẫn an toàn trên tài khoản đám mây của bạn và tải lại bất cứ khi nào cần mở.",
        },
      ],
      steps: [
        {
          title: "1. Quét các thư mục đồng bộ đám mây trên máy",
          detail: "Kiểm tra iCloud Drive và các thư mục nhà cung cấp lưu trữ đám mây gắn trên macOS.",
        },
        {
          title: "2. Lọc bỏ các tệp thuần đám mây chưa tải về",
          detail: "Đọc trạng thái tải về của từng tệp để tệp chỉ có trên mây không bao giờ lọt vào danh sách.",
        },
        {
          title: "3. Xếp 50 tệp lớn nhất theo kích thước",
          detail: "Sắp xếp các tệp đã tải về trên 50 KB trong 4.000 mục đầu của mỗi thư mục theo kích thước tệp.",
        },
        {
          title: "4. Thực hiện Unsync giải phóng SSD tức thì",
          detail: "Gỡ bản đệm trên máy Mac mà vẫn bảo toàn nguyên vẹn tệp gốc trên tài khoản đám mây.",
        },
      ],
      specs: [
        { label: "Bộ quét chuyên trách", value: "CloudDriveScanner (ClarifyData)" },
        { label: "Quy mô bảng xếp hạng", value: "50 tệp lớn nhất theo kích thước (4.000 mục đầu mỗi thư mục)" },
        { label: "Lọc tệp giữ chỗ online", value: "Bỏ qua tệp iCloud hay nhà cung cấp báo chưa tải về" },
        { label: "Cơ chế giải phóng", value: "Evict / Unsync bản đệm cục bộ" },
      ],
      safetyNote:
        "Thao tác Unsync chỉ gỡ bản sao đệm trên ổ đĩa cục bộ, không xoá tệp khỏi iCloud Drive hay kho đám mây của bạn.",
      metrics: [
        { label: "Danh sách ưu tiên", value: "Top 50 tệp nặng" },
        { label: "Tệp thuần đám mây", value: "Tự động lọc bỏ" },
        { label: "Dữ liệu trên mây", value: "Giữ nguyên 100%" },
      ],
    },
    {
      slug: "menu-bar-companion",
      category: "apps-companion",
      tileLayout: "quick-modal",
      iconName: "activity",
      badge: "Menu Bar · Darwin & IOKit",
      title: "Đồng hành trên thanh menu",
      shortDescription:
        "Bảng điều khiển gọn nhẹ trên thanh menu hiển thị trực tiếp tải CPU, áp lực RAM, chu kỳ pin, dung lượng đĩa trống, tốc độ mạng và ứng dụng ngốn tài nguyên.",
      seoTitle: "Menu Bar Companion — Theo dõi CPU, RAM, Pin & Mạng thời gian thực trên macOS",
      seoDescription:
        "Theo dõi trực tiếp CPU, áp lực bộ nhớ, sức khoẻ pin AppleSmartBattery, dung lượng ổ cứng và băng thông mạng ngay trên thanh Menu Bar của macOS 26.",
      heroLead:
        "Nằm gọn trên thanh trạng thái mà không cần cài thêm ứng dụng phụ, cung cấp thông số phần cứng thực tế đọc trực tiếp từ nhân Darwin và IOKit.",
      highlights: [
        {
          title: "Đo đạc ngoài luồng chính, tự nghỉ hoàn toàn khi đóng bảng",
          detail:
            "Chỉ lấy mẫu định kỳ khi bạn đang mở bảng trên thanh menu; ngay khi đóng lại, tiến trình ngừng lấy mẫu để tốn đúng 0% CPU nền.",
        },
        {
          title: "6 thẻ thông số trực tiếp & danh sách Top Consumers",
          detail:
            "Hiển thị biểu đồ CPU, áp lực RAM & Swap, chu kỳ sạc pin, tốc độ tải lên/xuống và cho phép đóng nhanh ứng dụng đang ngốn tài nguyên.",
        },
      ],
      steps: [
        {
          title: "1. Bấm biểu tượng Clarify trên thanh Menu Bar",
          detail: "Lấy mẫu tức thì thông số phần cứng ban đầu và mở bảng kính mờ 6 thẻ trạng thái.",
        },
        {
          title: "2. Cập nhật định kỳ mỗi 2 giây ở luồng nền",
          detail: "SerialTelemetrySampler đọc CPU, RAM, pin, mạng và danh sách tiến trình mà không làm khựng giao diện.",
        },
        {
          title: "3. Rà soát Top Consumers & dung lượng Thùng rác",
          detail: "Giữ ổn định thứ tự hàng giữa các chu kỳ và tuần tự hoá lượt đếm Thùng rác.",
        },
        {
          title: "4. Đóng bảng để giải phóng hoàn toàn vòng lặp",
          detail: "Hủy ngay bộ lấy mẫu và giải phóng view khi bảng đóng lại, trả mức tiêu thụ nền về 0%.",
        },
      ],
      specs: [
        { label: "API đo bộ nhớ & CPU", value: "host_statistics64 · vm.swapusage · rusage" },
        { label: "API đo năng lượng pin", value: "IOPSCopyPowerSourcesInfo · AppleSmartBattery" },
        { label: "Chu kỳ làm mới khi mở", value: "2,0 giây / lần (ngoài luồng chính)" },
        { label: "Tải nền khi đóng bảng", value: "0% CPU (giải phóng view hoàn toàn)" },
      ],
      safetyNote:
        "Mọi phép đo phần cứng chỉ đọc thông số hệ thống của macOS và hoàn toàn không gửi bất kỳ dữ liệu nào ra ngoài.",
      metrics: [
        { label: "Khi đóng bảng", value: "0% CPU nền" },
        { label: "Nguồn dữ liệu", value: "Darwin · IOKit" },
        { label: "Thông số trực tiếp", value: "6 thẻ trạng thái" },
      ],
    },
    {
      slug: "monitor-tools",
      category: "apps-companion",
      tileLayout: "quick-modal",
      iconName: "compass",
      badge: "Trạng thái Mac · Shortcuts · Song ngữ",
      title: "Theo dõi trực tiếp, Công cụ nhanh & Tích hợp",
      shortDescription:
        "Đồng hồ 3 vòng cung về trạng thái Mac, Công cụ nhanh, 5 phím tắt AppIntents, liên kết sâu clarify://, SingleCopy và song ngữ Việt – Anh.",
      seoTitle: "Theo dõi trực tiếp & Công cụ nhanh — Trạng thái Mac, phím tắt AppIntents & Tiếng Việt gốc",
      seoDescription:
        "Xem CPU, RAM và ổ đĩa trên đồng hồ 3 vòng cung của Theo dõi trực tiếp, mở Công cụ nhanh, dùng 5 phím tắt AppIntents, clarify:// và đổi Việt – Anh.",
      heroLead:
        "Gom theo dõi phần cứng hằng ngày, điều hướng qua liên kết sâu clarify://, phím tắt Shortcuts chỉ đọc và bảng kiểm tra 4 quyền hệ thống vào chung một giao diện gốc.",
      highlights: [
        {
          title: "5 phím tắt AppIntents, liên kết clarify:// & một bản chạy duy nhất",
          detail:
            "Đếm ứng dụng, tìm tệp sót lại mồ côi hoặc đếm mục khởi động từ ứng dụng Phím tắt; mở Kiểm tra tổng thể, Trình gỡ cài đặt hay bất kỳ phân hệ nào qua URL clarify://; cơ chế SingleCopy tự nhường quyền cho phiên bản đang mở.",
        },
        {
          title: "Bản địa hoá Việt – Anh 100% & đồng hồ 3 vòng cung tự nghỉ",
          detail:
            "Chuyển đổi ngôn ngữ ngay trong Cài đặt › Chung cùng công tắc theo dõi Thùng rác, và tự dừng vẽ đồng hồ 30 FPS khi cửa sổ bị che khuất.",
        },
      ],
      steps: [
        {
          title: "1. Xem CPU, RAM và ổ đĩa trong Theo dõi trực tiếp",
          detail: "Quan sát tỷ lệ thực đo của CPU, bộ nhớ và ổ khởi động trên đồng hồ 3 vòng cung đồng tâm bằng Core Animation.",
        },
        {
          title: "2. Mở nhanh phân hệ từ Công cụ nhanh, clarify:// & Phím tắt",
          detail: "Chạy 5 phím tắt AppIntents từ ứng dụng Phím tắt hoặc mở bất kỳ phân hệ nào bằng liên kết clarify://.",
        },
        {
          title: "3. Cấu hình danh sách bỏ qua & 4 quyền trong Cài đặt",
          detail: "Quản lý thư mục bảo vệ và kiểm tra Toàn quyền ổ đĩa, Tự động hóa, Quản lý ứng dụng cùng Tiến trình hỗ trợ nền.",
        },
        {
          title: "4. Tuỳ chỉnh ngôn ngữ Việt – Anh & theo dõi Thùng rác",
          detail: "Đổi ngôn ngữ hiển thị hoặc bật tắt bảng nhắc dọn tệp sót lại khi kéo app vào Thùng rác ngay trong Cài đặt › Chung.",
        },
      ],
      specs: [
        { label: "Tích hợp hệ thống", value: "5 AppIntents · clarify:// · SingleCopy guard" },
        { label: "Danh mục chuỗi bản địa hoá", value: "Localizable.xcstrings & InfoPlist.xcstrings" },
        { label: "Đồng hồ trạng thái phần cứng", value: "3 vòng cung Core Animation tự ngắt khi khuất" },
        { label: "Quản lý quyền minh bạch", value: "4 mục quyền trong Cài đặt › Quyền" },
      ],
      safetyNote:
        "Các phím tắt AppIntents chỉ đọc thông số hoặc mở đúng màn hình đích, tuyệt đối không tự động xoá tệp ngầm không qua xác nhận.",
      metrics: [
        { label: "Phím tắt hệ thống", value: "5 AppIntents" },
        { label: "Ngôn ngữ tích hợp", value: "Việt & Anh" },
        { label: "Khi che cửa sổ", value: "0% CPU vẽ" },
      ],
    },
  ],
  ecosystem: ECOSYSTEM_PROJECTS.vi,
};
