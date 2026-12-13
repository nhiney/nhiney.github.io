// Homepage projects, mirrored from the current BA CV (Smart-Logi, StravaOps, ICare).
// Kept apart from `pages.portfolio.projects` because /portfolio still shows its own list.

export type HomeProject = {
  title: string;
  subtitle: string;
  role: string;
  period: string;
  status?: { label: string; tone: "ongoing" | "done" };
  problem: string;
  actions: string[];
  tech: string[];
  /** `tall` is a portrait crop for wide cards, whose screenshot panel is taller than it is wide. */
  visual: { kind: "phone" | "window"; src: string[]; tall?: string };
  live?: string;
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
    tech: ["TypeScript", "NestJS", "Next.js", "PostgreSQL"],
    // The app sits behind a login, so the card shows the portal's public preview image.
    visual: { kind: "window", src: ["/projects/smartlogi-portal.webp"], tall: "/projects/smartlogi-portal-tall.webp" },
    live: "https://smart-logi.startup.id.vn/",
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
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Strava OAuth/API"],
    // Rules page, not the leaderboard: the leaderboard shows real club members.
    visual: { kind: "window", src: ["/projects/stravaops-rules.webp"], tall: "/projects/stravaops-rules-tall.webp" },
    live: "https://strava-ops.vercel.app/",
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
    tech: ["Figma", "Flutter/Dart", "Firebase"],
    visual: { kind: "phone", src: ["/projects/clinic-home.webp", "/projects/clinic-maps.webp"] },
    page: "/projects/smart-medical-booking-app/",
    repo: "https://github.com/nhiney/smart-clinic-booking-app",
  },
];

const VI: HomeProject[] = [
  {
    ...EN[0],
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
  },
  {
    ...EN[1],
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
  },
  {
    ...EN[2],
    subtitle: "Ứng dụng đặt lịch khám bệnh",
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
  },
];

export const HOME_PROJECTS: Record<string, HomeProject[]> = { en: EN, vi: VI };
