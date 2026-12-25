// How work moves through each product, lane by lane. Facts come from content/projects/*.mdx.

/** `lane` is an index into `lanes`; `unless` is what happens when the step does not go to plan. */
export type FlowStep = { lane: number; text: string; unless?: string };
export type Flow = { title: string; lanes: string[]; steps: FlowStep[]; after: string };

const VI: Flow[] = [
  {
    title: "Một tờ khai được hoàn thành thế nào.",
    lanes: ["Nhân viên", "Hệ thống", "Người duyệt"],
    steps: [
      { lane: 0, text: "Tạo lô hàng, đính kèm chứng từ" },
      { lane: 1, text: "Nhận loại và đọc từng chứng từ" },
      { lane: 0, text: "Sửa những trường AI đọc sai" },
      { lane: 1, text: "Đối chiếu các chứng từ", unless: "Có điểm lệch: xử lý, hoặc bỏ qua kèm lý do" },
      { lane: 2, text: "Đánh dấu đã kiểm với bản gốc", unless: "Chứng từ thay đổi: kiểm tra lại" },
      { lane: 1, text: "Soạn nháp tờ khai", unless: "Trị giá và thuế: để con người điền" },
      { lane: 2, text: "Xác nhận từng phần", unless: "Phần bị sửa: xác nhận lại" },
    ],
    after: "Sau đó tờ khai được xuất ra và nộp bằng phần mềm hải quan.",
  },
  {
    title: "Một tuần của câu lạc bộ được chấm thế nào.",
    lanes: ["Thành viên", "Hệ thống", "Admin"],
    steps: [
      { lane: 0, text: "Kết nối Strava một lần" },
      { lane: 0, text: "Tập luyện như thường" },
      { lane: 1, text: "Lấy hoạt động lúc 07:00 và 17:00" },
      { lane: 1, text: "Chấm tuần theo bộ quy tắc" },
      { lane: 1, text: "Mở khoản phạt cho tuần chưa đạt", unless: "Đồng bộ sau giúp tuần đạt: khoản đang chờ tự hủy" },
      { lane: 2, text: "Đánh dấu khoản phạt đã đóng", unless: "Đánh dấu nhầm: hoàn lại được" },
      { lane: 2, text: "Soạn báo cáo tuần" },
    ],
    after: "Khi admin đăng quy tắc mới, khoản phạt cũ vẫn giữ bộ quy tắc của lúc nó được mở.",
  },
  {
    title: "Một lượt khám đi từ app tới phòng bác sĩ thế nào.",
    lanes: ["Bệnh nhân", "Hệ thống", "Điều dưỡng", "Bác sĩ"],
    steps: [
      { lane: 0, text: "Chọn khoa, bác sĩ và giờ, hoặc nói điều mình cần" },
      { lane: 1, text: "Kiểm tra lại giờ lúc xác nhận", unless: "Giờ đã có người: không tạo lịch" },
      { lane: 0, text: "Đến quầy, mở mã QR", unless: "Đến sớm: mã mở trước giờ hẹn 60 phút" },
      { lane: 2, text: "Quét mã tại quầy", unless: "Sai ngày khám: mã không dùng được" },
      { lane: 1, text: "Cấp số, đưa vào hàng chờ", unless: "Từ 65 tuổi: được khám trước" },
      { lane: 3, text: "Khám và ghi hồ sơ" },
    ],
    after: "Đặt trong app, bằng giọng nói hay ở kiosk đều vào chung một lịch.",
  },
];

const EN: Flow[] = [
  {
    title: "How one declaration gets done.",
    lanes: ["Operator", "System", "Approver"],
    steps: [
      { lane: 0, text: "Create the shipment, attach the documents" },
      { lane: 1, text: "Classify and read each document" },
      { lane: 0, text: "Correct the fields the AI misread" },
      { lane: 1, text: "Compare the documents", unless: "Mismatch: handle it, or dismiss it with a reason" },
      { lane: 2, text: "Mark them checked against the originals", unless: "Document changed: check again" },
      { lane: 1, text: "Draft the declaration", unless: "Valuation and taxes: left for a person" },
      { lane: 2, text: "Confirm section by section", unless: "Section edited: confirm again" },
    ],
    after: "The declaration is then exported and filed in the customs software.",
  },
  {
    title: "How a club’s week gets judged.",
    lanes: ["Member", "System", "Admin"],
    steps: [
      { lane: 0, text: "Connect Strava once" },
      { lane: 0, text: "Train as usual" },
      { lane: 1, text: "Pull activities at 07:00 and 17:00" },
      { lane: 1, text: "Judge the week by the rule set" },
      { lane: 1, text: "Open a penalty for a missed week", unless: "A later sync passes the week: the pending penalty is dropped" },
      { lane: 2, text: "Mark the penalty paid", unless: "Marked by mistake: revert it" },
      { lane: 2, text: "Generate the weekly report" },
    ],
    after: "When an admin publishes new rules, old penalties keep the rule set they were opened with.",
  },
  {
    title: "How a visit goes from the app to the doctor’s room.",
    lanes: ["Patient", "System", "Nurse", "Doctor"],
    steps: [
      { lane: 0, text: "Pick department, doctor and time, or just say it" },
      { lane: 1, text: "Check the time again at confirmation", unless: "Already taken: nothing is booked" },
      { lane: 0, text: "Arrive and open the QR code", unless: "Early: the code opens 60 minutes before" },
      { lane: 2, text: "Scan it at the front desk", unless: "Wrong day: the code is refused" },
      { lane: 1, text: "Give a number, join the queue", unless: "Aged 65 or over: seen first" },
      { lane: 3, text: "Examine and write the record" },
    ],
    after: "Booked in the app, by voice or at the kiosk, every visit lands in one schedule.",
  },
];

export const FLOWS = { en: EN, vi: VI };
