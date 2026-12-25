import type { ShipmentStage, SlotKind } from "./rules";

// Words for the journey homepage. Project facts stay in homeProjects.ts; every number here
// is a rule from rules.ts or a fact stated in data/cv-en.ts and lib/i18n/dictionaries.ts.

export type SpecCase = ShipmentStage | "pass" | "fail" | "short" | "version" | "pick" | SlotKind;

type Step = { status: string; body: string; /** None while the digits themselves are the buttons. */ action?: string };
export type JourneyCopy = {
  role: string; tagline: string; taglineMark: string; /** `**words**` are lifted, so a skim still gets it. */ intro: string; cv: string; email: string;
  nav: { skip: string; projects: string; experience: string; certificates: string; blog: string; contact: string; menu: string; switchTo: string; switchLabel: string };
  /** The page in a few lines, for a recruiter in a hurry or to pass on to a colleague. */
  brief: { open: string; seeking: string; projects: string; also: string; copy: string; copied: string; close: string };
  /** Hard spaces keep compound words on one line. */
  wind: { lead: string; groups: [string, string, string] };
  work: { title: string; lead: string; problem: string; demo: string; others: string; github: string };
  tryIt: string; chose: string; made: string; caseStudy: string; code: string; sample: string;
  shipment: { papers: [string, string, string]; have: string; missing: string; check: string; checked: string; steps: Record<ShipmentStage, Step>; paper: string; read: string; digit: (d: string) => string; same: (d: string) => string };
  week: { days: string[]; dayNames: string[]; minutes: string; unit: string; counted: string; short: string; off: string; pass: string; passBody: (n: number) => string; fail: (missing: number) => string; failBody: string; tooShort: string; ruleLabel: string; need: (n: number) => string; version: (n: number) => string; easier: string; harder: string; lastWeek: (active: number, version: number) => string };
  slots: { group: string; kinds: Record<SlotKind, string>; start: string; startBody: string; answer: Record<SlotKind, { status: (t: string) => string; body: string }>; speak: string; speaking: string; phrase: string };
  /** The requirement behind what the visitor just did: given, when, then. */
  spec: { title: string; words: [string, string, string]; cases: Record<SpecCase, [string, string, string]> };
  /** One decision per product, each stated in its case study. */
  choices: [string, string, string];
  results: [string, string, string];
  experience: { title: string; lead: string; rows: { when: string; what: string; where: string; body: string; href?: string }[] };
  contact: { title: string; body: string; need: string; needHint: string; blow: string; blown: string; blownBody: string; again: string; subject: string; hello: (need: string) => string; copy: string; copied: string; cv: string };
};

const VI: JourneyCopy = {
  role: "Product Owner tại TP. Hồ Chí Minh",
  tagline: "Biến nhu cầu người dùng thành", taglineMark: "trải nghiệm số có giá trị.",
  intro: "Từ **thấu hiểu vấn đề**, xác định **thứ tự ưu tiên** đến **hoàn thiện cùng đội ngũ**, mình tập trung tạo ra những sản phẩm **hữu ích, dễ sử dụng** và mang lại giá trị thực.",
  cv: "Xem CV", email: "Gửi email",
  nav: { skip: "Tới phần dự án", projects: "Dự án", experience: "Kinh nghiệm", certificates: "Chứng chỉ", blog: "Blog", contact: "Liên hệ", menu: "Menu", switchTo: "EN", switchLabel: "Switch to English" },
  brief: { open: "Tóm tắt 30 giây", seeking: "Đang tìm vị trí Product Owner và các vị trí sản phẩm cấp junior, tại TP. Hồ Chí Minh hoặc làm từ xa (UTC+7).", projects: "Ba sản phẩm", also: "Học vấn và chứng chỉ", copy: "Sao chép để gửi đồng nghiệp", copied: "Đã chép", close: "Đóng" },
  wind: { lead: "Mình làm sản phẩm cho", groups: ["nhân\u00a0viên hải\u00a0quan,", "câu\u00a0lạc\u00a0bộ thể\u00a0thao và", "người lớn\u00a0tuổi đi\u00a0khám."] },
  work: { title: "Từ đặc tả đến màn hình.", lead: "Chọn một quy tắc để xem nó nằm ở đâu trong sản phẩm.", problem: "Vấn đề", demo: "Mở bản demo", others: "Code các dự án khác mình để trên GitHub.", github: "Xem trên GitHub" },
  tryIt: "Thử quy tắc", chose: "Quyết định quan trọng", made: "Tài liệu mình làm ra", caseStudy: "Đọc case study", code: "Mã nguồn", sample: "Ảnh và số liệu trong phần chơi thử là dữ liệu mẫu.",
  shipment: {
    papers: ["Hóa đơn", "Phiếu đóng gói", "Vận đơn"], have: "Đã có", missing: "Còn thiếu", check: "Cần xem xét", checked: "Đã kiểm",
    steps: {
      missing: { status: "Còn thiếu vận đơn", body: "Hệ thống nhắc ngay, trước khi ai đó nộp tờ khai.", action: "Thêm vận đơn" },
      review: { status: "Phiếu đóng gói cần xem xét", body: "Trọng lượng tịnh 4.160 kg lớn hơn cả bì 4.085 kg.", action: "Mở phiếu đóng gói" },
      open: { status: "AI đọc nhầm một chữ số", body: "Bấm vào chữ số sai. Hệ thống chờ bạn sửa, không tự đoán." },
      clear: { status: "Đủ chứng từ, số liệu khớp", body: "Giờ người phụ trách có thể chuyển hồ sơ sang bước tiếp theo.", action: "Thử lại từ đầu" },
    },
    paper: "Bản giấy", read: "AI đọc", digit: (d) => `Chữ số ${d}`, same: (d) => `Số ${d} khớp với bản giấy rồi, bạn xem lại nhé.`,
  },
  week: {
    days: ["T2", "T3", "T4", "T5", "T6", "T7", "CN"], dayNames: ["T2, thứ Hai", "T3, thứ Ba", "T4, thứ Tư", "T5, thứ Năm", "T6, thứ Sáu", "T7, thứ Bảy", "CN, Chủ nhật"],
    minutes: "Mỗi buổi vận động", unit: "phút", counted: "được tính", short: "chưa đủ phút", off: "nghỉ",
    pass: "Đạt tuần", passBody: (n) => `${n} ngày đủ 30 phút. Tuần này không phải góp quỹ.`,
    fail: (n) => `Còn thiếu ${n} ngày`, failBody: "Nếu tuần kết thúc lúc này, 100.000đ sẽ vào quỹ chung.",
    tooShort: "Buổi dưới 30 phút chưa được tính là một ngày. 100.000đ sẽ vào quỹ chung.",
    ruleLabel: "Đổi quy tắc của câu lạc bộ", need: (n) => `Cần ${n} ngày mỗi tuần`, version: (n) => `Quy tắc bản ${n}`, easier: "Bớt một ngày, đăng bản mới", harder: "Thêm một ngày, đăng bản mới",
    lastWeek: (n, v) => `Tuần trước có ${n} ngày vẫn là chưa đạt, vì đã xét theo bản ${v}.`,
  },
  slots: {
    group: "Chọn giờ khám", kinds: { free: "còn trống", taken: "đã có người đặt", own: "trùng lịch của bạn" },
    start: "Chọn một giờ khám", startBody: "Thử cả giờ bị gạch và giờ màu vàng nhé.",
    answer: {
      free: { status: (t) => `Giữ được ${t}`, body: "Giờ này còn trống, bạn chỉ cần xác nhận." },
      taken: { status: (t) => `${t} đã có người đặt`, body: "Ô này khóa lại, không thể đặt chồng lên lịch của người khác." },
      own: { status: (t) => `${t} trùng lịch của chính bạn`, body: "Bạn đã có một lịch khám khác vào giờ này, nên ô chuyển vàng để nhắc." },
    },
    speak: "Xem mẫu câu đặt lịch bằng giọng nói", speaking: "Đang nhận câu nói mẫu", phrase: "Đặt giúp bác lịch khám tim mạch lúc 9 giờ sáng.",
  },
  spec: {
    title: "Yêu cầu đang chạy", words: ["Cho", "Khi", "Thì"],
    cases: {
      missing: ["một lô hàng cần đủ ba chứng từ", "chưa có vận đơn", "báo còn thiếu gì, và để người phụ trách quyết định"],
      review: ["phiếu đóng gói đã được AI đọc", "trọng lượng tịnh lớn hơn cả bì", "chuyển phiếu sang “Cần xem xét” và chỉ rõ hai con số"],
      open: ["một con số AI đọc sai", "người dùng sửa theo bản giấy", "giữ lại số AI đã đọc và kiểm tra lại từ đầu"],
      clear: ["đủ ba chứng từ", "các con số đã khớp nhau", "bỏ cảnh báo; hệ thống vẫn không tự nộp tờ khai"],
      pass: ["một tuần có bảy ngày", "đủ số ngày cần, mỗi ngày từ 30 phút", "tuần đạt và không phát sinh tiền phạt"],
      fail: ["một tuần có bảy ngày", "chưa đủ số ngày cần khi tuần kết thúc", "ghi 100.000đ vào quỹ chung"],
      short: ["một buổi vận động đã đồng bộ", "buổi đó dưới 30 phút", "không tính là một ngày vận động"],
      version: ["một tuần đã kết thúc và đã có kết quả", "admin đăng bản quy tắc mới", "tuần cũ giữ bản đã xét nó, tuần này dùng bản mới"],
      pick: ["danh sách giờ khám của bác sĩ", "bệnh nhân mở lịch", "phân biệt rõ giờ trống, giờ đã đặt và giờ trùng lịch"],
      free: ["một giờ khám còn trống", "bệnh nhân chọn giờ đó", "giữ giờ và chuyển sang bước xác nhận"],
      taken: ["một giờ khám đã có người đặt", "bệnh nhân khác chọn giờ đó", "khóa ô và mời chọn giờ khác"],
      own: ["bệnh nhân đã có lịch khám vào giờ này", "họ chọn đúng giờ đó với bác sĩ khác", "báo trùng lịch, không tạo lịch mới"],
    },
  },
  choices: [
    "AI không tự chốt tờ khai. Người phụ trách sửa và xác nhận từng mục rồi mới xuất file. Số AI đọc vẫn được giữ lại để hoàn tác.",
    "Tuần cũ không bị chấm lại bằng quy tắc mới. Mỗi khoản góp quỹ giữ nguyên bản quy tắc đã sinh ra nó.",
    "Màn hình mở lâu có thể đã cũ, nên app kiểm tra lại giờ khám ngay lúc xác nhận.",
  ],
  results: [
    "Chính xác 99,5% ở trường thông tin chung và 100% ở chi tiết hàng hóa, trong mẫu 12 chứng từ thật từ 6 lô hàng.",
    "Quy tắc tính điểm cho 4 nhóm môn, câu lạc bộ khác có thể cấu hình lại.",
    "Quy tắc đặt lịch ngăn trùng giờ, dùng chung cho 3 vai trò: bệnh nhân, bác sĩ và admin.",
  ],
  experience: {
    title: "Kinh nghiệm",
    lead: "Mình tìm hiểu cách mọi người làm việc, viết đặc tả rồi cùng làm ra sản phẩm.",
    rows: [
      { when: "08/2026 – nay", what: "Business Analyst & Lập trình viên", where: "Smart-Logi", body: "Phỏng vấn đại lý giao nhận và hải quan, viết SRS, kiểm thử AI đọc chứng từ." },
      { when: "04 – 09/2026", what: "Product Owner & Lập trình viên", where: "StravaOps", body: "Vẽ user flow, đặt quy tắc tính điểm và mức phạt cho câu lạc bộ." },
      { when: "02 – 06/2026", what: "Product Owner & Lập trình viên chính", where: "ICare", body: "Khảo sát người dùng, thiết kế wireframe, làm việc cùng nhóm 4 người." },
      { when: "03/2026", what: "Đồng tác giả nghiên cứu AI sinh viên", where: "Cuộc thi NCKH sinh viên, HUIT", body: "Đề tài mạng xã hội tích hợp AI cho sinh viên; mình đóng góp kiến trúc hệ thống và tương tác cốt lõi." },
      { when: "04 – 11/2026", what: "7 chứng chỉ Google có xác minh", where: "Coursera", body: "Business Intelligence, quản lý dự án, UX, AI, Python và digital marketing.", href: "/certificates/" },
      { when: "đến 2027", what: "Cử nhân Công nghệ Thông tin", where: "Trường Đại học Công Thương TP. Hồ Chí Minh", body: "GPA 3,4 / 4,0.", href: "/resume/" },
    ],
  },
  contact: { title: "Nếu vị trí phù hợp, hãy email mình.", body: "Mình tìm vị trí Product Owner và các vị trí sản phẩm cấp junior, tại TP. Hồ Chí Minh hoặc làm từ xa (UTC+7).", need: "Nhu cầu của bạn là gì?", needHint: "Ví dụ: đội mình duyệt đơn bằng tay, chậm và hay sót", blow: "Thổi", blown: "Hạt đã bay đi.", blownBody: "Câu của bạn đã nằm trong lá thư soạn sẵn, bạn chỉ cần bấm gửi. Trang này không lưu lại gì.", again: "Mở thư", subject: "Một nhu cầu cần gom lại", hello: (need) => `Chào Nhi,\n\nMình đang có nhu cầu này: ${need}\n\n`, copy: "Sao chép", copied: "Đã chép", cv: "CV (PDF)" },
};

const EN: JourneyCopy = {
  role: "Product Owner in Ho Chi Minh City",
  tagline: "Turning user needs into", taglineMark: "digital experiences that matter.",
  intro: "From **understanding the problem** and **setting priorities** to **delivering with the team**, I focus on building products that are **useful, easy to use**, and bring real value.",
  cv: "View my CV", email: "Email me",
  nav: { skip: "Skip to the projects", projects: "Projects", experience: "Experience", certificates: "Certificates", blog: "Blog", contact: "Contact", menu: "Menu", switchTo: "VI", switchLabel: "Chuyển sang tiếng Việt" },
  brief: { open: "30-second summary", seeking: "Looking for Product Owner and junior product roles, in Ho Chi Minh City or remote (UTC+7).", projects: "Three products", also: "Education and certificates", copy: "Copy to send to a colleague", copied: "Copied", close: "Close" },
  wind: { lead: "I make products for", groups: ["customs\u00a0staff,", "sports\u00a0clubs and", "older\u00a0patients."] },
  work: { title: "From spec to screen.", lead: "Pick a rule to see where it sits in the product.", problem: "The problem", demo: "Open the demo", others: "Code for my other projects is on GitHub.", github: "View on GitHub" },
  tryIt: "Try the rule", chose: "The key decision", made: "What I produced", caseStudy: "Read the case study", code: "Source code", sample: "Screens and figures you can try here are sample data.",
  shipment: {
    papers: ["Invoice", "Packing list", "Bill of lading"], have: "On file", missing: "Missing", check: "Needs review", checked: "Checked",
    steps: {
      missing: { status: "The bill of lading is missing", body: "The system says so right away, before anyone files.", action: "Add the bill of lading" },
      review: { status: "The packing list needs review", body: "Net weight 4,160 kg is above gross weight 4,085 kg.", action: "Open the packing list" },
      open: { status: "The AI misread one digit", body: "Press the wrong digit. The system waits for you instead of guessing." },
      clear: { status: "All papers in, numbers agree", body: "The person in charge can now move the file to the next step.", action: "Start again" },
    },
    paper: "On paper", read: "AI read", digit: (d) => `Digit ${d}`, same: (d) => `The ${d} matches the paper, look again.`,
  },
  week: {
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], dayNames: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    minutes: "Each session lasts", unit: "min", counted: "counted", short: "too short", off: "rest",
    pass: "The week passes", passBody: (n) => `${n} ${n === 1 ? "day" : "days"} with 30 minutes or more. Nothing goes to the fund.`,
    fail: (n) => (n === 1 ? "One more day needed" : `${n} more days needed`), failBody: "If the week ended now, 100,000 VND would go to the club fund.",
    tooShort: "A session under 30 minutes does not count as a day. 100,000 VND would go to the club fund.",
    ruleLabel: "Change the club’s rule", need: (n) => `${n} ${n === 1 ? "day" : "days"} needed a week`, version: (n) => `Rule version ${n}`, easier: "One day fewer, publish a new version", harder: "One day more, publish a new version",
    lastWeek: (n, v) => `Last week had ${n} days and still fails, because version ${v} judged it.`,
  },
  slots: {
    group: "Pick a time", kinds: { free: "free", taken: "already booked", own: "clashes with your own visit" },
    start: "Pick an appointment time", startBody: "Try a crossed-out one and the yellow one too.",
    answer: {
      free: { status: (t) => `${t} is yours to confirm`, body: "Nobody has this time, so you can book it." },
      taken: { status: (t) => `${t} is already booked`, body: "The slot stays locked, so nobody can book on top of someone else." },
      own: { status: (t) => `${t} clashes with your own visit`, body: "You already have another appointment then, so the slot turns yellow to warn you." },
    },
    speak: "Show a sample spoken request", speaking: "Taking the sample request", phrase: "Please book me a heart check-up at 9 in the morning.",
  },
  spec: {
    title: "The requirement in play", words: ["Given", "When", "Then"],
    cases: {
      missing: ["a shipment that needs three papers", "the bill of lading is not there", "say what is missing, and leave the decision to a person"],
      review: ["a packing list read by the AI", "net weight is above gross weight", "move it to “Needs review” and point at both numbers"],
      open: ["a number the AI misread", "someone corrects it from the paper", "keep what the AI read and run the check again"],
      clear: ["all three papers are in", "the numbers agree", "drop the warning; the system still never files by itself"],
      pass: ["a week of seven days", "enough days have 30 minutes each", "the week passes and no penalty is created"],
      fail: ["a week of seven days", "it ends with too few active days", "add 100,000 VND to the club fund"],
      short: ["a synced activity", "it lasts under 30 minutes", "do not count it as an active day"],
      version: ["a week that has ended with a result", "an admin publishes a new rule version", "that week keeps its version, this week uses the new one"],
      pick: ["a doctor’s list of times", "a patient opens it", "tell apart free, booked and clashing times"],
      free: ["a free appointment time", "a patient picks it", "hold it and move on to confirmation"],
      taken: ["a time someone has booked", "another patient picks it", "keep it locked and offer other times"],
      own: ["a patient with a visit at this time", "they pick the same time with another doctor", "warn about the clash and create nothing"],
    },
  },
  choices: [
    "The AI never closes a declaration by itself. A person corrects it and confirms each section before export. What the AI read is kept, so a change can be undone.",
    "Past weeks are not judged again by new rules. Each payment keeps the version of the rules that caused it.",
    "A screen left open can be out of date, so the app checks the time again at the moment of confirming.",
  ],
  results: [
    "99.5% accuracy on header fields and 100% on line items, in a sample of 12 real documents from 6 shipments.",
    "Scoring rules for 4 sport groups, which other clubs can configure for themselves.",
    "Booking rules that prevent overlaps, shared by 3 roles: patient, doctor and admin.",
  ],
  experience: {
    title: "Experience",
    lead: "I learn how people work, write the spec, then help build it.",
    rows: [
      { when: "Aug 2026 – now", what: "Business Analyst & Developer", where: "Smart-Logi", body: "Interviewed forwarders and customs brokers, wrote the SRS, tested how the AI reads documents." },
      { when: "Apr – Sep 2026", what: "Product Owner & Developer", where: "StravaOps", body: "Drew the user flows and set the scoring and penalty rules for the club." },
      { when: "Feb – Jun 2026", what: "Product Owner & Lead Developer", where: "ICare", body: "Surveyed users, designed the wireframes, worked with a 4-member team." },
      { when: "Mar 2026", what: "Co-author, student AI research", where: "HUIT Student Research Competition", body: "An AI-integrated social network for students; I contributed the system architecture and core interactions." },
      { when: "Apr – Nov 2026", what: "7 verified Google certificates", where: "Coursera", body: "Business intelligence, project management, UX, AI, Python and digital marketing.", href: "/certificates/" },
      { when: "until 2027", what: "Bachelor of Information Technology", where: "Ho Chi Minh City University of Industry and Trade", body: "GPA 3.4 / 4.0.", href: "/resume/" },
    ],
  },
  contact: { title: "If the role fits, email me.", body: "I am looking for Product Owner and junior product roles, in Ho Chi Minh City or remote (UTC+7).", need: "What do you need?", needHint: "For example: my team approves orders by hand, slowly", blow: "Blow", blown: "The seeds are away.", blownBody: "Your words are waiting in an email, all you do is press send. This page keeps nothing.", again: "Open the email", subject: "A need to gather", hello: (need) => `Hi Nhi,\n\nHere is a need I have: ${need}\n\n`, copy: "Copy", copied: "Copied", cv: "Résumé (PDF)" },
};

export const JOURNEY_COPY: Record<"en" | "vi", JourneyCopy> = { en: EN, vi: VI };
