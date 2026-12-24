// Homepage projects, mirrored from the current BA CV (Smart-Logi, StravaOps, ICare).
// Kept apart from `pages.portfolio.projects` because /portfolio still shows its own list.

/** Something the product decides, and where it shows on the screenshot. */
export type ProductRule = {
  title: string;
  text: string;
  /** Which screen, then x, y, width, height in that image's own pixels. */
  at: [screen: number, x: number, y: number, w: number, h: number];
};

export type HomeProject = {
  title: string;
  subtitle: string;
  role: string;
  period: string;
  status?: { label: string; tone: "ongoing" | "done" };
  problem: string;
  actions: string[];
  /** What the product does, shown as a strip so a visitor gets it without reading the screenshot. */
  features: { title: string; desc: string }[];
  /** The one result a recruiter should remember, taken from the facts above. */
  outcome: { value: string; label: string; /** A few words, for the overview list. */ short: string };
  /** Product documents and evidence she produced (proof of PO work, not just screens). */
  artifacts: string[];
  tech: string[];
  /** `size` is the pixel size of every file in `src`; it holds the layout before they load. */
  visual: { kind: "phone" | "window"; src: string[]; size: [number, number] };
  rules: ProductRule[];
  live?: string;
  /** Overrides the "Live site" button text, e.g. for a simulated demo rather than a production site. */
  liveLabel?: string;
  page?: string;
  repo?: string;
};

const EN: HomeProject[] = [
  {
    title: "Smart-Logi",
    subtitle: "AI-assisted customs declaration platform",
    role: "Business Analyst & Developer",
    period: "Aug 2026 – Present",
    status: { label: "In progress", tone: "ongoing" },
    problem:
      "Customs staff typed data from invoices, packing lists and bills of lading into declarations by hand. Cross-checking documents was slow and error-prone.",
    actions: [
      "Interviewed freight forwarders and customs brokers to map their document handling and declaration workflow",
      "Wrote the SRS with BPMN diagrams, user flows and an ERD, and defined roles and access rules for preparers and reviewers",
      "Tested AI extraction on 12 real documents from 6 shipments: 99.5% accuracy on header fields and 100% on line items in the evaluated sample",
    ],
    features: [
      { title: "Shipment file", desc: "Invoices, packing lists and declarations kept in one file per shipment" },
      { title: "Declaration prep", desc: "Draft the customs declaration from the file, then cross-check it before filing" },
      { title: "HS code lookup", desc: "Suggested codes and duty rates from the goods description" },
      { title: "AI extraction", desc: "Reads documents into fields: 99.5% accurate on header fields in testing" },
    ],
    outcome: { value: "99.5%", label: "accuracy on header fields across 12 real documents from 6 shipments; 100% on line items", short: "accuracy on header fields" },
    rules: [
      { title: "Missing papers raise a flag", text: "This shipment has no bill of lading, so it says so before anyone files.", at: [0, 465, 1017, 660, 75] },
      { title: "A mismatch waits for a person", text: "The packing list doesn't add up, so it moves to Needs review.", at: [0, 1770, 877, 250, 75] },
      { title: "Errors say what is wrong", text: "Net weight is above gross weight, with a link to the file.", at: [0, 483, 1484, 894, 117] },
    ],
    artifacts: ["Broker interviews", "SRS", "BPMN", "User flows", "ERD", "Role & access rules", "AI test set"],
    tech: ["TypeScript", "NestJS", "Next.js", "PostgreSQL"],
    // Screens come from the sample-data demo (public/demos): the real app sits behind a login.
    visual: { kind: "window", src: ["/projects/smart-logi-check-en.webp"], size: [2400, 1729] },
    live: "https://smart-logi.startup.id.vn/",
    page: "/projects/smart-logi/",
  },
  {
    title: "StravaOps",
    subtitle: "Sports club operations platform",
    role: "Product Owner & Developer",
    period: "Apr – Sep 2026",
    status: { label: "Completed", tone: "done" },
    problem:
      "Sports clubs collected activity data, calculated weekly scores and prepared reports by hand. StravaOps automates tracking with flexible scoring rules.",
    actions: [
      "Analyzed a running club's workflow and drew user flows for members and admins: tracking, weekly scoring, leaderboards, reports",
      "Defined scoring rules for 4 sport groups, covering weekly targets, penalties and special cases, and made them configurable for other clubs",
      "Built automatic Strava activity syncing and contributed to scoring, leaderboard and penalty features",
    ],
    features: [
      { title: "Strava auto-sync", desc: "Activities arrive on their own, with no manual logging" },
      { title: "Weekly PASS/FAIL", desc: "4 active days a week, where 30+ minutes counts as a day" },
      { title: "Automatic penalties", desc: "A missed week adds 100,000 VND to the club fund" },
      { title: "Leaderboard & stats", desc: "Weekly rankings for members, reports for admins" },
    ],
    outcome: { value: "4", label: "sport groups scored automatically each week, with rules other clubs can configure", short: "sport groups scored automatically" },
    rules: [
      { title: "Four active days pass the week", text: "A day counts once it has 30 minutes of activity.", at: [0, 1838, 824, 200, 528] },
      { title: "Four sport groups, one table", text: "Running, cycling, swimming and yoga share the same leaderboard.", at: [0, 1251, 824, 145, 528] },
      { title: "The next step is clear", text: "Each row says how many activities it takes to move up.", at: [0, 298, 960, 590, 95] },
    ],
    artifacts: ["Workflow analysis", "User flows", "Scoring rules", "Penalty rules", "Admin reports"],
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Strava OAuth/API"],
    // From the sample-data demo: the live leaderboard shows real club members.
    visual: { kind: "window", src: ["/projects/stravaops-leaderboard-en.webp"], size: [2312, 1760] },
    live: "https://strava-ops.vercel.app/",
    page: "/projects/stravaops/",
  },
  {
    title: "ICare",
    subtitle: "Medical appointment booking app",
    role: "Product Owner & Lead Developer",
    period: "Feb – Jun 2026",
    status: { label: "Completed", tone: "done" },
    problem:
      "Older patients and people new to technology find online booking hard. ICare keeps booking simple and prevents overlapping appointments.",
    actions: [
      "Ran user surveys and designed Figma wireframes around simple booking steps, plus a voice-assisted booking feature for older patients",
      "Defined booking rules against overlapping appointments and permissions for 3 roles: Patient, Doctor and Admin",
      "Worked with a 4-member team to clarify requirements and split tasks, then wrote test cases and tested main flows on real devices",
    ],
    features: [
      { title: "Voice booking", desc: "Older patients book by speaking instead of typing" },
      { title: "No double-booking", desc: "Firebase transactions block overlapping appointments" },
      { title: "Hospital finder", desc: "Search and compare hospitals by specialty on a map" },
      { title: "3 roles", desc: "Patient, Doctor and Admin, each with its own permissions" },
    ],
    outcome: { value: "0", label: "overlapping appointments: booking rules block double-booking across 3 roles", short: "overlapping appointments" },
    rules: [
      { title: "A booked slot is locked", text: "Taken times are struck out. Times that clash with the patient's own visit turn yellow.", at: [0, 38, 812, 643, 432] },
      { title: "Speak instead of typing", text: "A large microphone sits in the middle of the navigation bar.", at: [1, 301, 1372, 117, 117] },
      { title: "Change or cancel on the card", text: "Check-in, reschedule and cancel are large buttons on every visit.", at: [2, 72, 611, 576, 90] },
    ],
    artifacts: ["User surveys", "Figma wireframes", "Booking rules", "Sprint plans", "Test cases"],
    tech: ["Figma", "Flutter/Dart", "Firebase"],
    visual: { kind: "phone", src: ["/projects/icare-time-en.webp", "/projects/icare-home-en.webp", "/projects/icare-visits-en.webp"], size: [720, 1558] },
    // Static click-through simulation of the app, kiosk and QR device (public/demos/icare).
    live: "/demos/icare/index.html?lang=en",
    liveLabel: "Interactive demo",
    page: "/projects/smart-medical-booking-app/",
    repo: "https://github.com/nhiney/smart-clinic-booking-app",
  },
];

const VI: HomeProject[] = [
  {
    ...EN[0],
    visual: { kind: "window", src: ["/projects/smart-logi-check-vi.webp"], size: [2400, 1729] },
    subtitle: "Nền tảng khai báo hải quan có hỗ trợ AI",
    role: "Business Analyst & Lập trình viên",
    period: "08/2026 – Hiện tại",
    status: { label: "Đang thực hiện", tone: "ongoing" },
    problem:
      "Nhân viên hải quan phải nhập tay dữ liệu từ hóa đơn, phiếu đóng gói và vận đơn vào tờ khai. Việc đối chiếu chéo chứng từ tốn thời gian và dễ sai sót.",
    actions: [
      "Phỏng vấn đại lý giao nhận và đại lý hải quan để nắm quy trình xử lý chứng từ và khai báo",
      "Viết SRS kèm sơ đồ BPMN, user flow và ERD; xác định vai trò và quyền truy cập cho người lập và người duyệt tờ khai",
      "Kiểm thử trích xuất AI trên 12 chứng từ thật từ 6 lô hàng: chính xác 99.5% ở trường thông tin chung và 100% ở chi tiết hàng hóa trong mẫu đánh giá",
    ],
    features: [
      { title: "Hồ sơ theo lô hàng", desc: "Invoice, packing list và tờ khai gom về một hồ sơ cho mỗi lô" },
      { title: "Chuẩn bị tờ khai", desc: "Lập tờ khai từ hồ sơ, rà soát với chứng từ trước khi nộp" },
      { title: "Tra cứu mã HS", desc: "Gợi ý mã và thuế suất theo mô tả hàng hóa" },
      { title: "AI trích xuất chứng từ", desc: "Đọc chứng từ thành dữ liệu: chính xác 99.5% ở trường thông tin chung khi kiểm thử" },
    ],
    outcome: { value: "99.5%", label: "độ chính xác ở trường thông tin chung trên 12 chứng từ thật từ 6 lô hàng; 100% ở chi tiết hàng hóa", short: "chính xác ở thông tin chung" },
    rules: [
      { title: "Thiếu chứng từ là báo", text: "Lô hàng này chưa có vận đơn, hệ thống nhắc trước khi nộp tờ khai.", at: [0, 465, 1026, 519, 75] },
      { title: "Số liệu lệch thì chờ người xem", text: "Phiếu đóng gói có số không khớp nên chuyển sang Cần xem xét.", at: [0, 1770, 885, 246, 75] },
      { title: "Báo lỗi phải nói rõ sai gì", text: "Trọng lượng tịnh lớn hơn cả bì, kèm link mở đúng file.", at: [0, 483, 1491, 894, 117] },
    ],
    artifacts: ["Phỏng vấn đại lý", "SRS", "BPMN", "User flow", "ERD", "Phân quyền", "Bộ kiểm thử AI"],
  },
  {
    ...EN[1],
    visual: { kind: "window", src: ["/projects/stravaops-leaderboard-vi.webp"], size: [2312, 1760] },
    subtitle: "Nền tảng vận hành câu lạc bộ thể thao",
    role: "Product Owner & Lập trình viên",
    period: "04 – 09/2026",
    status: { label: "Đã hoàn thành", tone: "done" },
    problem:
      "Các câu lạc bộ thể thao phải tự thu thập dữ liệu hoạt động, tính điểm hằng tuần và làm báo cáo. StravaOps tự động hóa việc theo dõi với bộ quy tắc tính điểm linh hoạt.",
    actions: [
      "Phân tích quy trình của một câu lạc bộ chạy bộ, vẽ user flow cho thành viên và admin: theo dõi hoạt động, tính điểm tuần, bảng xếp hạng, báo cáo",
      "Xác định quy tắc tính điểm cho 4 nhóm môn, gồm mục tiêu tuần, mức phạt và trường hợp đặc biệt, có thể cấu hình cho câu lạc bộ khác",
      "Xây dựng đồng bộ hoạt động Strava tự động và tham gia phát triển tính điểm, bảng xếp hạng, mức phạt",
    ],
    features: [
      { title: "Đồng bộ Strava", desc: "Hoạt động tự cập nhật, không cần nhập tay" },
      { title: "Chấm PASS/FAIL theo tuần", desc: "Đủ 4 ngày active mỗi tuần, từ 30 phút trở lên tính 1 ngày" },
      { title: "Phạt tự động", desc: "Tuần chưa đạt góp 100.000đ vào quỹ chung" },
      { title: "Xếp hạng & thống kê", desc: "Bảng xếp hạng tuần cho thành viên, báo cáo cho admin" },
    ],
    outcome: { value: "4", label: "nhóm môn được hệ thống tự chấm mỗi tuần, quy tắc để câu lạc bộ khác tự cấu hình", short: "nhóm môn được chấm tự động" },
    rules: [
      { title: "Đủ 4 ngày là đạt tuần", text: "Ngày nào vận động từ 30 phút trở lên thì được tính.", at: [0, 1838, 824, 200, 528] },
      { title: "Bốn nhóm môn, một bảng", text: "Chạy, đạp xe, bơi hay yoga đều xếp hạng chung.", at: [0, 1251, 824, 145, 528] },
      { title: "Biết cách lên hạng", text: "Mỗi dòng ghi rõ cần thêm mấy hoạt động để lên hạng.", at: [0, 298, 960, 491, 95] },
    ],
    artifacts: ["Phân tích quy trình", "User flow", "Quy tắc tính điểm", "Quy tắc phạt", "Báo cáo cho admin"],
  },
  {
    ...EN[2],
    visual: { kind: "phone", src: ["/projects/icare-time-vi.webp", "/projects/icare-home-vi.webp", "/projects/icare-visits-vi.webp"], size: [720, 1558] },
    subtitle: "Ứng dụng đặt lịch khám bệnh",
    live: "/demos/icare/index.html?lang=vi",
    liveLabel: "Xem demo tương tác",
    role: "Product Owner & Lập trình viên chính",
    period: "02 – 06/2026",
    status: { label: "Đã hoàn thành", tone: "done" },
    problem:
      "Người lớn tuổi và người chưa quen công nghệ thấy đặt lịch khám online khó dùng. ICare giữ các bước đặt lịch đơn giản và ngăn trùng lịch hẹn.",
    actions: [
      "Khảo sát người dùng và thiết kế wireframe Figma với các bước đặt lịch đơn giản, kèm tính năng đặt lịch bằng giọng nói cho người lớn tuổi",
      "Xác định quy tắc chống trùng lịch hẹn và phân quyền cho 3 vai trò: Bệnh nhân, Bác sĩ, Admin",
      "Cùng nhóm 4 người làm rõ yêu cầu, chia việc; viết test case và kiểm thử các luồng chính trên thiết bị thật",
    ],
    features: [
      { title: "Đặt lịch bằng giọng nói", desc: "Người lớn tuổi nói thay vì gõ để đặt lịch" },
      { title: "Chống trùng lịch", desc: "Firebase Transaction chặn lịch hẹn chồng nhau" },
      { title: "Tìm bệnh viện", desc: "Tìm và so sánh bệnh viện theo chuyên khoa trên bản đồ" },
      { title: "3 vai trò", desc: "Bệnh nhân, Bác sĩ, Admin với quyền riêng" },
    ],
    outcome: { value: "0", label: "lịch hẹn trùng nhau: quy tắc đặt lịch chặn trùng cho cả 3 vai trò", short: "lịch hẹn trùng nhau" },
    rules: [
      { title: "Giờ đã đặt thì khóa", text: "Giờ có người đặt bị gạch đi. Giờ trùng lịch của chính người bệnh thì tô vàng.", at: [0, 38, 790, 643, 432] },
      { title: "Nói thay vì gõ", text: "Nút micro lớn nằm giữa thanh điều hướng.", at: [1, 301, 1372, 117, 117] },
      { title: "Đổi hay hủy ngay trên thẻ", text: "Check-in, đổi lịch và hủy là ba nút lớn trên từng lịch hẹn.", at: [2, 72, 611, 576, 90] },
    ],
    artifacts: ["Khảo sát người dùng", "Wireframe Figma", "Quy tắc đặt lịch", "Kế hoạch sprint", "Test case"],
  },
];

export const HOME_PROJECTS: Record<string, HomeProject[]> = { en: EN, vi: VI };
