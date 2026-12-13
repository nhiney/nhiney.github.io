// UI labels that only the redesigned homepage uses. Content (projects,
// skills, experience…) still comes from `pages.portfolio` in the shared
// dictionaries; this file only holds the new chrome around it.

import { useLanguage } from "@/context/LanguageContext";
import { dictionaries } from "@/lib/i18n/dictionaries";
import certificates from "@/data/certificates.json";

const UI = {
  en: {
    factRole: "Target role",
    factEducation: "Education",
    factFocus: "Focus",
    factLocation: "Based in",
    education: "Bachelor of Information Technology · Ho Chi Minh City University of Industry and Trade · graduating 2027",
    role: "Business Analyst / Product Owner · currently at Bonbon Mobility",
    focus: "Requirements, user stories and sprint delivery for mobile and web products",
    location: "Ho Chi Minh City, Vietnam",
    localTime: "Local time",
    statHours: "Hours of coding",
    statSource: "Tracked on WakaTime",
    certCta: `See all ${certificates.length} certificates`,
    copied: "Copied",
    copyEmail: "Copy email",
    available: "Currently at Bonbon Mobility",
    backToTop: "Back to top",
    linkProject: "See the project",
    linkCv: "Read it in my CV",
    linkCerts: "See all certificates",
    verify: "Verify",
    caseStudy: "Source code",
    caseStudyCta: "View case study",
    liveSite: "Live site",
    contribution: "What I did",
    // Homepage voice: specific, first person, no slogans.
    tagline: "Turning user needs into",
    taglineMark: "digital experiences that matter.",
    statement: "From **understanding the problem** and **setting priorities** to **delivering with the team**, I focus on building products that are **useful, easy to use**, and bring real value.",
    metaLead: "Product Owner",
    summary: "IT student focused on business analysis and product ownership. I turn user problems into clear requirements, then work with developers sprint by sprint until the product ships.",
    glanceLine: "Most recently I led a 4-person team building a healthcare booking app, owning user research, Figma wireframes, functional specs, sprint planning and real-device testing. I also code in Flutter, Firebase and ASP.NET MVC, so my specs match how developers actually build.",
    ctaCv: "View my CV",
    ctaEmail: "Email me",
    contactHeading: "Have a problem worth solving? Let's talk.",
  },
  vi: {
    factRole: "Vị trí mục tiêu",
    factEducation: "Học vấn",
    factFocus: "Trọng tâm",
    factLocation: "Nơi ở",
    education: "Cử nhân Công nghệ Thông tin · Trường Đại học Công Thương TP. Hồ Chí Minh · tốt nghiệp 2027",
    role: "Business Analyst / Product Owner · hiện làm tại Bonbon Mobility",
    focus: "Phân tích yêu cầu, viết user story và điều phối sprint cho sản phẩm mobile, web",
    location: "TP. Hồ Chí Minh, Việt Nam",
    localTime: "Giờ địa phương",
    statHours: "Giờ lập trình",
    statSource: "Ghi nhận bởi WakaTime",
    certCta: `Xem đủ ${certificates.length} chứng chỉ`,
    copied: "Đã sao chép",
    copyEmail: "Sao chép email",
    available: "Hiện làm tại Bonbon Mobility",
    backToTop: "Lên đầu trang",
    linkProject: "Xem dự án",
    linkCv: "Xem trong CV",
    linkCerts: "Xem tất cả chứng chỉ",
    verify: "Xác minh",
    caseStudy: "Mã nguồn",
    caseStudyCta: "Xem chi tiết dự án",
    liveSite: "Xem bản chạy thật",
    contribution: "Phần mình phụ trách",
    tagline: "Biến nhu cầu người dùng thành",
    taglineMark: "trải nghiệm số có giá trị.",
    statement: "Từ **thấu hiểu vấn đề**, xác định **thứ tự ưu tiên** đến **hoàn thiện cùng đội ngũ**, mình tập trung tạo ra những sản phẩm **hữu ích, dễ sử dụng** và mang lại giá trị thực.",
    metaLead: "Product Owner",
    summary: "Sinh viên CNTT định hướng Business Analyst và Product Owner. Mình chuyển vấn đề của người dùng thành yêu cầu rõ ràng, rồi đồng hành cùng đội phát triển qua từng sprint cho đến khi sản phẩm hoàn thiện.",
    glanceLine: "Gần nhất, mình dẫn dắt nhóm 4 người xây dựng ứng dụng đặt lịch khám, phụ trách nghiên cứu người dùng, wireframe Figma, đặc tả chức năng, lập kế hoạch sprint và kiểm thử trên thiết bị thật. Mình cũng tự code bằng Flutter, Firebase và ASP.NET MVC, nên đặc tả luôn sát với cách đội phát triển làm việc.",
    ctaCv: "Xem CV",
    ctaEmail: "Gửi email",
    contactHeading: "Bạn có một vấn đề đáng giải quyết? Mình cùng trò chuyện nhé.",
  },
} as const;

export type HomeUi = { [K in keyof (typeof UI)["en"]]: string };

type ProjectItem = {
  tag: string; title: string; role: string; period: string;
  problem: string; actions?: string[]; impact: string[];
};

export type PortfolioCopy = {
  hero: {
    status: string; headline_pre: string; headline_acc1: string; headline_mid: string;
    sub_pre: string; cta_projects: string; cta_cv: string; cta_contact: string;
  };
  stats: { value: string; label: string }[];
  about: {
    eyebrow: string; heading_1: string; heading_2: string; heading_3: string;
    p1: string; p2: string; p3: string; tags: string[];
  };
  traits: { icon: string; title: string; body: string }[];
  skills: { eyebrow: string; heading: string; desc: string; groups: { category: string; items: string[] }[] };
  projects: {
    eyebrow: string; heading: string; desc: string; all_cta: string;
    label_problem: string; label_actions: string; label_impact: string; label_case_study: string;
    items: ProjectItem[];
  };
  experience: {
    eyebrow: string; heading: string; desc: string;
    items: { kind: "leadership" | "research" | "learning"; period: string; title: string; org: string; desc: string; evidence: string[] }[];
  };
  certifications: {
    eyebrow: string; heading: string; desc: string; all_cta: string;
    items: { emoji: string; title: string; issuer: string; date: string }[];
  };
  contact: { eyebrow: string; heading: string; desc: string; cta: string; github: string; linkedin: string };
};

export function useHomeCopy(): { copy: PortfolioCopy; ui: HomeUi; language: string } {
  const { language } = useLanguage();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const lang = (dictionaries[language] as any)?.pages?.portfolio;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const en = (dictionaries.en as any).pages.portfolio;
  const ui = (UI as Record<string, HomeUi>)[language] ?? UI.en;
  return { copy: { ...en, ...(lang ?? {}) } as PortfolioCopy, ui, language };
}

/** Coursera verify link for a homepage certificate title ("Google AI Professional" → the "Google AI" credential). */
export function certVerifyUrl(title: string): string {
  const match = certificates.find((c) => title === c.title || title.startsWith(`${c.title} `));
  return match?.verifyUrl ?? "/certificates/";
}
