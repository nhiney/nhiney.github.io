export const SITE_CONFIG = {
  name: "Yen Nhi",
  // Diacritics are how Vietnamese searchers type the name; the ASCII form
  // lives in the description and in Person.alternateName.
  fullName: "Nguyễn Thị Yến Nhi",
  // ≤60 chars — primary keyword first for Google ranking signal
  title: "Nguyễn Thị Yến Nhi — Product Owner",
  // ≤155 chars — natural keyword density, action-oriented
  description: "Nguyen Thi Yen Nhi — Product Owner in Ho Chi Minh City. Led a 4-person team to ship a healthcare booking app, from user research and specs to sprint delivery.",
  // startup.id.vn is the live domain — GitHub Pages redirects to here
  url: "https://startup.id.vn",
  keywords: [
    "Nguyễn Thị Yến Nhi",
    "Nguyen Thi Yen Nhi",
    "Yến Nhi Product Owner",
    "Product Owner Vietnam",
    "Product Owner Ho Chi Minh City",
    "Product Owner TP.HCM",
    "User Stories",
    "Product Backlog",
    "Agile Scrum",
    "Requirements Analysis",
  ],
  links: {
    github: "https://github.com/nhiney",
    linkedin: "https://www.linkedin.com/in/nhi-yen/",
    email: "nhiyen.engineer@gmail.com",
    wakatime: "https://wakatime.com/@nhiney",
    portfolio: "https://startup.id.vn",
  },
  projects: {
    // External deployment — there is no internal /mei-closet route
    "Mei Closet": "https://mei-closet.vercel.app",
  },
  author: "Nguyễn Thị Yến Nhi",
  // Paste the token from Google Search Console → Settings → Ownership
  // verification → "HTML tag" (the content="..." value). Leave "" to omit.
  // Free, and required to get the site crawled fast + see search queries.
  googleSiteVerification: "",
  ogImages: {
    home:         "https://startup.id.vn/journey/share.jpg" /* the homepage opening, 1200x630 */,
    blog:         "https://startup.id.vn/og/blog.png?v=2",
    books:        "https://startup.id.vn/og/books.png?v=2",
    projects:     "https://startup.id.vn/og/projects.png?v=2",
    certificates: "https://startup.id.vn/og/certificates.png?v=2",
    mindMap:      "https://startup.id.vn/og/mind-map.png?v=2",
    resume:       "https://startup.id.vn/og/resume.png?v=2",
    portfolio:    "https://startup.id.vn/og/portfolio.png?v=2",
  },
};

/** Homepage switch: false brings back the previous homepage, bar and footer. */
export const JOURNEY_HOME: boolean = true;

export const NAV_ITEMS = [
  // Fellowship VNNIC — hidden from global nav; page still reachable at /nguyenthiyennhi-fellowship-vnnic-hcm.
  // To re-enable, uncomment the line below.
  // { name: "Fellowship", href: "/nguyenthiyennhi-fellowship-vnnic-hcm" },

  { name: "Experience", href: "/#experience" },
  { name: "Projects", href: "/#projects" },
  { name: "Certificates", href: "/certificates" },
  { name: "Blog", href: "/blog" },
  { name: "Contact", href: "/waitlist" },
  { name: "Books", href: "/books" },
];

export const HERO_CONTENT = {
  welcome: "Welcome to my engineering product page",
  firstName: "Yen Nhi",
  roles: ["Backend Specialist", "Full-stack Engineer", "Security Enthusiast"],
  description: "Building secure, scalable, and high-performance backend systems. Passionate about architecting robust databases and developing mobile solutions with Flutter.",
};

export const SKILLS = [
  {
    category: "Languages & Core",
    items: ["Dart", "C#", "PHP", "Python", "PL/SQL", "JavaScript"],
  },
  {
    category: "Backend & Web",
    items: ["Flutter", "Laravel", "ASP.NET MVC", "Oracle DB", "Firebase", "Node.js"],
  },
  {
    category: "Tools & Specialty",
    items: ["RBAC Security", "Database Security", "REST APIs", "Git", "Wakatime", "Tkinter"],
  },
];

export const EDUCATION_DATA = [
  {
    year: "Present",
    title: "Software Engineering Student",
    organization: "Information Technology",
    description: "Specializing in Building Secure and Scalable Systems. Currently focusing on complex system integration and backend optimization.",
  }
];

export const EXTRACURRICULAR_DATA = [
  {
    year: "2024",
    title: "Project Lead",
    organization: "E-commerce & Healthcare Apps",
    description: "Leading development teams for clinic booking and sports field management systems using Flutter and Laravel.",
  },
  {
    year: "Passions",
    title: "Continuous Learning",
    organization: "WakaTime-tracked Activity",
    description: "Maintaining a deep focus on coding efficiency and activity patterns, with a goal of 'not wasting' time in 2025.",
  }
];

export const APPROACH_ITEMS = [
  {
    title: "Architecture & Design",
    description: "Focusing on solid database ERD designs and secure backend architectural patterns.",
  },
  {
    title: "Secure Development",
    description: "Implementing Role-Based Access Control and protecting against common vulnerabilities like SQL injection.",
  },
  {
    title: "Rapid Implementation",
    description: "Utilizing modern frameworks like ASP.NET MVC and Laravel to deliver functional, high-performance systems.",
  }
];

export const IMPACT_METRICS = [
  { label: "Repositories", value: "8+", icon: "Briefcase" },
  { label: "Contributions", value: "186+", icon: "Code" },
  { label: "Main Tech", value: "3+", icon: "Zap" },
];

export const MIND_MAP_DATA = {
  root: "Yen Nhi",
  branches: [
    {
      label: "Technical Skills",
      items: ["Backend Systems", "Mobile Flutter", "Database Security"],
    },
    {
      label: "Main Projects",
      items: ["S-Book Clinic", "Sport Booking", "Secured DB"],
    },
    {
      label: "Learning",
      items: ["Cloud Architecture", "Advanced Security"],
    },
    {
      label: "Strengths",
      items: ["Product Mindset", "Leadership"],
    },
    {
      label: "Interests",
      items: ["Acrylic Drawing", "Open Source"],
    },
  ],
};
