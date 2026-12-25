import type { ShipmentStage, SlotKind, TaskId, Verdict } from "./rules";

// Words for the homepage. Project facts stay in homeProjects.ts; every number here
// is a rule from rules.ts or a fact stated in data/cv-en.ts and lib/i18n/dictionaries.ts.

export type SpecCase = ShipmentStage | "pass" | "fail" | "short" | "version" | "pick" | SlotKind;

type Step = { status: string; body: string; /** None while the digits themselves are the buttons. */ action?: string };
export type Principle = { line: string; choice: string; price: string };
export type JourneyCopy = {
  role: string; /** What she is looking for, in one line under the buttons. */ seeking: string; tagline: string; taglineMark: string; /** `**words**` are lifted, so a skim still gets it. */ intro: string; cv: string; email: string;
  nav: { skip: string; projects: string; skills: string; experience: string; certificates: string; blog: string; contact: string; menu: string; switchTo: string; switchLabel: string };
  /** The page in a few lines, for a recruiter in a hurry or to pass on to a colleague. */
  brief: { open: string; seeking: string; projects: string; also: string; copy: string; copied: string; close: string };
  /** Hard spaces keep compound words on one line. */
  wind: { lead: string; groups: [string, string, string] };
  work: { title: string; lead: string; problem: string; demo: string; others: string; github: string };
  /** What to do at each playable rule: heading and one line. */
  play: [[string, string], [string, string], [string, string]];
  /** Heads the list of her own work in a case study. */ did: string; made: string; /** Leads to the swimlane chart in the case study. */ flow: string; caseStudy: string; code: string; sample: string;
  shipment: { papers: [string, string, string]; have: string; missing: string; check: string; checked: string; steps: Record<ShipmentStage, Step>; paper: string; read: string; digit: (d: string) => string; same: (d: string) => string };
  week: { days: string[]; dayNames: string[]; minutes: string; unit: string; counted: string; short: string; off: string; pass: string; passBody: (n: number) => string; fail: (missing: number) => string; failBody: string; tooShort: string; ruleLabel: string; need: (n: number) => string; version: (n: number) => string; easier: string; harder: string; lastWeek: (active: number, version: number) => string };
  slots: { group: string; kinds: Record<SlotKind, string>; start: string; startBody: string; answer: Record<SlotKind, { status: (t: string) => string; body: string }>; speak: string; speaking: string; phrase: string };
  /** The requirement behind what the visitor just did: given, when, then. */
  spec: { title: string; words: [string, string, string]; cases: Record<SpecCase, [string, string, string]> };
  /** One requirement per product, for its case study: the story and which cases above accept it. */
  trace: { title: string; story: string; accept: string; items: { story: string; cases: SpecCase[] }[] };
  /** One belief per product, the choice that proves it and what that choice cost. */
  principles: { title: string; lead: string; chose: string; price: string; items: [Principle, Principle, Principle] };
  backlog: {
    title: string; lead: string; sprint: string; points: (n: number) => string; note: string; again: string;
    tasks: Record<TaskId, [string, string]>; verdicts: Record<Verdict, [string, string]>;
    fullTitle: string; full: (task: string, needs: number, left: number) => string;
  };
  results: [string, string, string];
  experience: { title: string; lead: string; rows: { when: string; what: string; where: string; body: string; href?: string }[] };
  /** Skill first, then where she used it in each of the three products. */
  proof: { title: string; lead: string; skill: string; rows: [string, string, string, string][] };
  contact: { title: string; copy: string; copied: string; cv: string; facts: [string, string][]; letters: string; templates: { label: string; subject: string; body: string }[] };
};

const VI: JourneyCopy = {
  role: "Product Owner tại TP. Hồ Chí Minh",
  seeking: "Đang tìm vị trí Product\u00a0Owner, TP.HCM hoặc từ xa.",
  tagline: "Biến nhu cầu người dùng thành", taglineMark: "trải nghiệm số có giá trị.",
  intro: "Từ **thấu hiểu vấn đề**, xác định **thứ tự ưu tiên** đến **hoàn thiện cùng đội ngũ**, mình tập trung tạo ra những sản phẩm **hữu ích, dễ sử dụng** và mang lại giá trị thực.",
  cv: "Xem CV", email: "Gửi email",
  nav: { skip: "Tới phần dự án", projects: "Dự án", skills: "Kỹ năng", experience: "Kinh nghiệm", certificates: "Chứng chỉ", blog: "Blog", contact: "Liên hệ", menu: "Menu", switchTo: "EN", switchLabel: "Switch to English" },
  brief: { open: "Tóm tắt 30 giây", seeking: "Đang tìm vị trí Product Owner và các vị trí sản phẩm cấp junior, tại TP. Hồ Chí Minh hoặc làm từ xa (UTC+7).", projects: "Ba sản phẩm", also: "Học vấn và chứng chỉ", copy: "Sao chép để gửi đồng nghiệp", copied: "Đã chép", close: "Đóng" },
  wind: { lead: "Mình làm sản phẩm cho", groups: ["nhân\u00a0viên hải\u00a0quan,", "câu\u00a0lạc\u00a0bộ thể\u00a0thao và", "người lớn\u00a0tuổi đi\u00a0khám."] },
  work: { title: "Từ đặc tả đến màn hình.", lead: "Chọn một quy tắc để xem nó nằm ở đâu trong sản phẩm.", problem: "Vấn đề", demo: "Mở bản demo", others: "Code các dự án khác mình để trên GitHub.", github: "Xem trên GitHub" },
  play: [
    ["Bạn thử kiểm lô hàng này.", "Thêm chứng từ còn thiếu, rồi sửa chữ số mà AI đọc nhầm."],
    ["Bạn thử chấm một tuần.", "Đổi số phút tập hoặc đổi quy tắc, rồi xem tuần này đạt hay chưa."],
    ["Bạn thử đặt một giờ khám.", "Chạm vào giờ đã có người, hoặc giờ trùng với lịch của chính bạn."],
  ],
  did: "Mình đã làm gì", made: "Tài liệu mình làm ra", flow: "Xem sơ đồ quy trình", caseStudy: "Đọc case study", code: "Mã nguồn", sample: "Ảnh và số liệu trong phần chơi thử là dữ liệu mẫu.",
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
  trace: {
    title: "Một yêu cầu, viết ra thế nào.", story: "User story", accept: "Tiêu chí nghiệm thu",
    items: [
      { story: "Là nhân viên làm tờ khai, tôi muốn biết ngay chỗ số liệu không khớp giữa các chứng từ, để sửa trước khi nộp.", cases: ["review", "open"] },
      { story: "Là admin câu lạc bộ, tôi muốn đổi quy tắc giữa mùa mà kết quả các tuần cũ vẫn giữ nguyên, để không phải giải thích lại.", cases: ["version"] },
      { story: "Là bệnh nhân lớn tuổi, tôi muốn chỉ đặt được giờ còn trống, để không đến nơi mới biết bị trùng.", cases: ["taken", "own"] },
    ],
  },
  principles: {
    title: "Cách mình ra quyết định.", lead: "Ba sản phẩm khác nhau, một niềm tin chung: phần mềm gánh việc lặp lại, con người giữ quyền quyết định.", chose: "Mình chọn", price: "Cái giá",
    items: [
      { line: "AI gợi ý, con người quyết định.", choice: "Smart-Logi không tự chốt tờ khai. Người phụ trách sửa và xác nhận từng phần, số AI đã đọc vẫn được giữ lại để hoàn tác.", price: "Chậm hơn một nút “tự động hết”. Đổi lại, tờ khai nào cũng có người kiểm và chịu trách nhiệm." },
      { line: "Quy tắc đổi được, lịch sử thì không.", choice: "StravaOps cho câu lạc bộ đổi quy tắc lúc nào cũng được, nhưng tuần cũ giữ nguyên bản quy tắc đã chấm nó.", price: "Mỗi lần đổi phải lưu thêm một phiên bản. Đổi lại, ai thắc mắc cũng xem được vì sao." },
      { line: "Làm cho người khó dùng nhất trước.", choice: "ICare chia việc đặt lịch thành bốn bước lớn, và người lớn tuổi có thể nói thay vì gõ.", price: "Nhiều bước hơn một màn hình gom hết. Đổi lại, mỗi lúc chỉ phải quyết định một việc." },
    ],
  },
  backlog: {
    title: "Thử làm Product Owner một phút.", lead: "Một app đặt lịch khám, một sprint 10 điểm, sáu việc đang chờ. Bản nháp này có một lỗ hổng, bạn sẽ đổi việc nào?",
    sprint: "Sprint đầu tiên", points: (n) => `${n} điểm`, note: "Số điểm là ví dụ.", again: "Chọn lại",
    tasks: {
      map: ["Bản đồ phòng khám", "Tìm nơi khám gần nhà"], booking: ["Đặt lịch bốn bước", "Chọn khoa, bác sĩ, giờ rồi xác nhận"], news: ["Tin tức y khoa", "Bài đọc mỗi ngày"],
      voice: ["Đặt lịch bằng giọng nói", "Nói thay vì gõ"], reminder: ["Nhắc uống thuốc", "Thông báo theo đơn thuốc"], clash: ["Chặn trùng lịch", "Một giờ khám chỉ một người giữ"],
    },
    verdicts: {
      empty: ["Sprint đang trống", "Chọn vài việc ở danh sách, mình sẽ nói điều gì xảy ra với người bệnh."],
      nobody: ["Chưa ai đặt được lịch", "Các việc này có ích, nhưng thiếu phần đặt lịch thì người bệnh vẫn phải gọi điện hoặc xếp hàng."],
      clash: ["Hai người, cùng một giờ khám", "Đặt được rồi, nhưng chưa có gì chặn trùng. Lỗi này lộ ra ngay ở quầy, trước mặt người bệnh."],
      left: ["Chạy được, nhưng còn sót một nhóm", "Đặt được và không trùng. Người lớn tuổi, nhóm gặp khó nhất, vẫn phải tự gõ từng bước."],
      ready: ["Đặt được, không trùng, ai cũng dùng được", "Vừa đủ 10 điểm. Đây cũng là ba phần cốt lõi của ICare. Bản đồ, tin tức và nhắc thuốc đợi sprint sau."],
    },
    fullTitle: "Sprint không còn chỗ", full: (task, needs, left) => `“${task}” cần ${needs} điểm mà chỉ còn ${left}. Muốn thêm thì phải bỏ bớt một việc.`,
  },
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
  proof: {
    title: "Kỹ năng, kèm việc đã làm.", lead: "Bạn đang có một bản mô tả công việc? Dò theo hàng để xem mình đã làm phần đó ở đâu.", skill: "Kỹ năng",
    rows: [
      ["Tìm hiểu người dùng", "Phỏng vấn đại lý giao nhận và hải quan", "Phân tích quy trình của một câu lạc bộ chạy bộ", "Khảo sát người dùng, chú ý nhóm lớn tuổi"],
      ["Viết yêu cầu", "SRS, BPMN, user flow, ERD", "User flow cho thành viên và admin", "Wireframe Figma, kế hoạch sprint"],
      ["Đặt quy tắc nghiệp vụ", "Quy tắc đối chiếu chứng từ, quyền của từng vai trò", "Cách tính điểm và mức phạt cho 4 nhóm môn", "Chặn trùng lịch, quyền của 3 vai trò"],
      ["Kiểm chứng", "Thử AI trên 12 chứng từ thật từ 6 lô hàng", "Unit test cho phần tính điểm", "Test case, chạy thử trên thiết bị thật"],
      ["Làm việc với kỹ thuật", "Next.js, NestJS, PostgreSQL", "Next.js, PostgreSQL, API của Strava", "Flutter, Firebase, cùng nhóm 4 người"],
    ],
  },
  contact: {
    title: "Nếu vị trí phù hợp, hãy email mình.", copy: "Sao chép", copied: "Đã chép", cv: "CV (PDF)",
    facts: [["Vị trí", "Product Owner và các vị trí sản phẩm cấp junior"], ["Nơi làm việc", "TP. Hồ Chí Minh hoặc từ xa (UTC+7)"], ["Học vấn", "Cử nhân Công nghệ Thông tin, đến 2027"]],
    letters: "Thư soạn sẵn, bạn chỉ cần điền",
    templates: [
      { label: "Mời phỏng vấn", subject: "Mời phỏng vấn: Product Owner", body: "Chào Nhi,\n\nCông ty: \nVị trí: \nThời gian phỏng vấn: \nHình thức (trực tiếp hay online): \n" },
      { label: "Hỏi về một dự án", subject: "Hỏi về dự án của Nhi", body: "Chào Nhi,\n\nDự án: \nCâu hỏi: \n" },
    ],
  },
};

const EN: JourneyCopy = {
  role: "Product Owner in Ho Chi Minh City",
  seeking: "Open to Product\u00a0Owner roles, HCMC or remote.",
  tagline: "Turning user needs into", taglineMark: "digital experiences that matter.",
  intro: "From **understanding the problem** and **setting priorities** to **delivering with the team**, I focus on building products that are **useful, easy to use**, and bring real value.",
  cv: "View my CV", email: "Email me",
  nav: { skip: "Skip to the projects", projects: "Projects", skills: "Skills", experience: "Experience", certificates: "Certificates", blog: "Blog", contact: "Contact", menu: "Menu", switchTo: "VI", switchLabel: "Chuyển sang tiếng Việt" },
  brief: { open: "30-second summary", seeking: "Looking for Product Owner and junior product roles, in Ho Chi Minh City or remote (UTC+7).", projects: "Three products", also: "Education and certificates", copy: "Copy to send to a colleague", copied: "Copied", close: "Close" },
  wind: { lead: "I make products for", groups: ["customs\u00a0staff,", "sports\u00a0clubs and", "older\u00a0patients."] },
  work: { title: "From spec to screen.", lead: "Pick a rule to see where it sits in the product.", problem: "The problem", demo: "Open the demo", others: "Code for my other projects is on GitHub.", github: "View on GitHub" },
  play: [
    ["Check this shipment yourself.", "Add the missing document, then fix the digit the AI misread."],
    ["Judge a week yourself.", "Change the minutes or the rule, then see whether the week passes."],
    ["Book a visit yourself.", "Press a time someone has taken, or one that clashes with your own visit."],
  ],
  did: "What I did", made: "What I produced", flow: "See the process chart", caseStudy: "Read the case study", code: "Source code", sample: "Screens and figures you can try here are sample data.",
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
  trace: {
    title: "One requirement, written down.", story: "User story", accept: "Acceptance criteria",
    items: [
      { story: "As an operator preparing a declaration, I want to see at once where the documents disagree, so that I can fix it before filing.", cases: ["review", "open"] },
      { story: "As a club admin, I want to change the rules mid-season while past weeks keep their results, so that nothing has to be argued again.", cases: ["version"] },
      { story: "As an older patient, I want to book only times that are really free, so that I do not find out about a clash at the clinic.", cases: ["taken", "own"] },
    ],
  },
  principles: {
    title: "How I decide.", lead: "Three different products, one belief: software carries the repeated work, people keep the decision.", chose: "I chose", price: "The price",
    items: [
      { line: "AI suggests, people decide.", choice: "Smart-Logi never closes a declaration by itself. A person corrects and confirms each section, and what the AI read is kept so it can be undone.", price: "Slower than one “do it all” button. In return, every declaration has someone who checked it and answers for it." },
      { line: "Rules can change, history cannot.", choice: "StravaOps lets a club change its rules at any time, but a past week keeps the version that judged it.", price: "Every change means storing one more version. In return, anyone who asks can see why." },
      { line: "Start with whoever finds it hardest.", choice: "ICare splits booking into four large steps, and older patients can speak instead of typing.", price: "More steps than one screen with everything. In return, there is only one thing to decide at a time." },
    ],
  },
  backlog: {
    title: "Be the Product Owner for a minute.", lead: "A clinic booking app, one sprint of 10 points, six tasks waiting. This draft has a gap: what would you swap?",
    sprint: "The first sprint", points: (n) => `${n} points`, note: "The points are examples.", again: "Start over",
    tasks: {
      map: ["Clinic map", "Find a clinic near home"], booking: ["Four-step booking", "Department, doctor, time, confirm"], news: ["Medical news", "Something to read every day"],
      voice: ["Booking by voice", "Speak instead of typing"], reminder: ["Medicine reminders", "Alerts from the prescription"], clash: ["Block double bookings", "One person holds each time"],
    },
    verdicts: {
      empty: ["The sprint is empty", "Pick a few tasks from the list and I will tell you what happens to the patients."],
      nobody: ["Nobody can book yet", "These tasks help, but without booking patients still have to call or queue."],
      clash: ["Two people, the same time", "Booking works, but nothing stops a clash. This one shows up at the front desk, in front of the patients."],
      left: ["It works, but leaves a group out", "People can book, and times never clash. Older patients, who struggle most, still have to type every step."],
      ready: ["Bookable, no clashes, usable by everyone", "Exactly 10 points. These are also the three core parts of ICare. The map, news and reminders wait for the next sprint."],
    },
    fullTitle: "The sprint is full", full: (task, needs, left) => `“${task}” needs ${needs} points and only ${left} are left. To add it, take something out.`,
  },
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
  proof: {
    title: "Skills, with the work behind them.", lead: "Have a job description at hand? Read across a row to see where I did that part.", skill: "Skill",
    rows: [
      ["Learning from users", "Interviewed freight forwarders and customs brokers", "Analysed how a running club works", "User surveys, with older patients in mind"],
      ["Writing requirements", "SRS, BPMN, user flows, ERD", "User flows for members and admins", "Figma wireframes, sprint plans"],
      ["Setting business rules", "Document checks, access for each role", "Scoring and penalties for 4 sport groups", "No double bookings, access for 3 roles"],
      ["Checking it works", "Tested the AI on 12 real documents from 6 shipments", "Unit tests on the scoring", "Test cases, run on real devices"],
      ["Working with engineering", "Next.js, NestJS, PostgreSQL", "Next.js, PostgreSQL, the Strava API", "Flutter, Firebase, with a 4-member team"],
    ],
  },
  contact: {
    title: "If the role fits, email me.", copy: "Copy", copied: "Copied", cv: "Résumé (PDF)",
    facts: [["Role", "Product Owner and junior product roles"], ["Location", "Ho Chi Minh City or remote (UTC+7)"], ["Education", "Bachelor of Information Technology, until 2027"]],
    letters: "Emails with the questions filled in",
    templates: [
      { label: "Invite me to an interview", subject: "Interview invitation: Product Owner", body: "Hi Nhi,\n\nCompany: \nRole: \nInterview time: \nIn person or online: \n" },
      { label: "Ask about a project", subject: "A question about your project", body: "Hi Nhi,\n\nProject: \nQuestion: \n" },
    ],
  },
};

export const JOURNEY_COPY: Record<"en" | "vi", JourneyCopy> = { en: EN, vi: VI };
