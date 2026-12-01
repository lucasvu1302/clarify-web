import { BRAND_ACCENT_HEX, type EcosystemProject, type Locale } from "./schema";

export const ECOSYSTEM_PROJECTS: Readonly<
  Record<Locale, readonly EcosystemProject[]>
> = {
  vi: [
    {
      id: "switchboard",
      name: "Switchboard",
      badge: "Notch & CLI · macOS",
      category: "Trung tâm điều phối tai thỏ",
      accentHex: BRAND_ACCENT_HEX,
      tagline:
        "Biến tai thỏ MacBook thành không gian điều khiển Liquid Glass cho lập trình viên.",
      description:
        "Chuyển đổi hồ sơ Claude êm ái, quản lý proxy .test cục bộ, hộp nhớ bảo mật Touch ID, phụ đề trực tiếp trên máy và theo dõi hệ thống ngay trên đỉnh màn hình.",
      highlights: [
        "Cánh tai thỏ 48pt hiển thị sóng nhạc, trạng thái stack .test và thú cưng",
        "Định tuyến HTTPS cục bộ và hộp nhớ mã hoá AES-GCM 256 bằng Secure Enclave",
        "Đi kèm công cụ dòng lệnh swb có chế độ chạy thử an toàn",
      ],
      href: "https://switchboard.lucasvu.io.vn/vi",
    },
    {
      id: "nookbar",
      name: "NookBar",
      badge: "Menu Bar · macOS",
      category: "Quản lý thanh menu",
      accentHex: BRAND_ACCENT_HEX,
      tagline:
        "Giữ thanh menu MacBook gọn gàng, chừa khoảng trống hoàn hảo quanh tai thỏ.",
      description:
        "Ẩn bớt biểu tượng ít dùng, phân nhóm thanh trạng thái thông minh và phối hợp mượt mà với bảng theo dõi Menu Bar của Clarify.",
      highlights: [
        "Tự động nhường vùng tai thỏ không làm khuất biểu tượng trạng thái",
        "Mở nhanh cụm biểu tượng ẩn bằng cử chỉ rê chuột hoặc phím tắt",
        "Nhẹ tuyệt đối, viết thuần Swift cho macOS hiện đại",
      ],
      href: "https://github.com/lucasvu1302",
    },
    {
      id: "pureshot",
      name: "PureShot",
      badge: "Capture · macOS",
      category: "Chụp & trình bày ảnh màn hình",
      accentHex: BRAND_ACCENT_HEX,
      tagline:
        "Biến ảnh chụp màn hình thô thành khung hình sản phẩm sắc nét trong tích tắc.",
      description:
        "Công cụ chụp, căn lề, đổ bóng kính và chú thích nhanh trên máy Mac dành cho kỹ sư thường xuyên viết tài liệu kỹ thuật và bản phát hành.",
      highlights: [
        "Bo góc chuẩn tỉ lệ cửa sổ macOS và nền gradient tinh tế",
        "Che thông tin nhạy cảm trước khi chia sẻ lên PR hoặc bài viết",
        "Xử lý hoàn toàn cục bộ trên máy, xuất ảnh tức thì vào Clipboard",
      ],
      href: "https://github.com/lucasvu1302",
    },
  ],
  en: [
    {
      id: "switchboard",
      name: "Switchboard",
      badge: "Notch & CLI · macOS",
      category: "Liquid Glass notch hub",
      accentHex: BRAND_ACCENT_HEX,
      tagline:
        "Turn your MacBook notch into a Liquid Glass command center for developers.",
      description:
        "Switch Claude profiles politely, run local .test HTTPS stacks, lock sensitive snippets with Touch ID, and read on-device live captions from the top edge of your screen.",
      highlights: [
        "48pt notch wings for live audio visualizers, .test health, and pixel pets",
        "Secure Enclave AES-GCM 256 clipboard vault and instant phrase translation",
        "Paired with the swb CLI with dry-run previews",
      ],
      href: "https://switchboard.lucasvu.io.vn/en",
    },
    {
      id: "nookbar",
      name: "NookBar",
      badge: "Menu Bar · macOS",
      category: "Menu bar organizer",
      accentHex: BRAND_ACCENT_HEX,
      tagline:
        "Keep your MacBook menu bar tidy while leaving room around the notch.",
      description:
        "Tuck away noisy status icons, group utilities cleanly, and pair naturally with Clarify's menu bar companion.",
      highlights: [
        "Preserves clear breathing room beside the MacBook camera housing",
        "Instant hover or shortcut reveal for hidden status bar items",
        "Native Swift footprint built for modern macOS",
      ],
      href: "https://github.com/lucasvu1302",
    },
    {
      id: "pureshot",
      name: "PureShot",
      badge: "Capture · macOS",
      category: "Screenshot framing & markup",
      accentHex: BRAND_ACCENT_HEX,
      tagline:
        "Turn raw macOS captures into crisp, presentation-ready visuals in seconds.",
      description:
        "Fast local capture framing, balanced backgrounds, and clean callouts built for engineers documenting releases and pull requests.",
      highlights: [
        "True macOS window radii, subtle glass rims, and balanced padding",
        "Quick redaction tools before sharing screenshots in issues or docs",
        "100% on-device rendering straight back to your clipboard",
      ],
      href: "https://github.com/lucasvu1302",
    },
  ],
};
