'use strict';
/* ICare demo — patient / doctor / admin app. Data + rules live in shared.js. */

/* English copy (keys are the Vietnamese source text; shared.js already holds dates, specialties, statuses and sample data).
   'ctx|text' keys give a different English for the same Vietnamese word in one context, see tc(). */
Object.assign(EN, {
  // roles, scenarios, panel
  'Đang đăng nhập: Bác Nguyễn Văn An, 68 tuổi.': 'Signed in as Mr. Nguyễn Văn An, 68.',
  'Đang đăng nhập: BS. Trần Minh Khoa, khoa Tim mạch.': 'Signed in as Dr. Trần Minh Khoa, Cardiology.',
  'Đang đăng nhập: Quản trị viên phòng khám.': 'Signed in as the clinic administrator.',
  'Đặt lịch khám': 'Book an appointment', 'Chuyên khoa → bác sĩ → giờ khám → xác nhận': 'Specialty → doctor → time → confirm',
  'Chặn lịch trùng giờ': 'Block overlapping bookings', 'Chọn {day} {time}, trùng lịch đã có': 'Pick {time} {on}: overlaps a booking',
  'Hai lịch phải cách nhau ít nhất 30 phút': 'Bookings must be at least 30 minutes apart',
  'Check-in bằng mã QR': 'Check in with a QR code', 'Mở trước giờ hẹn 60 phút, cấp số thứ tự': 'Opens 60 min before; gives a queue number',
  'Đặt lịch bằng giọng nói': 'Book by voice', 'Nói hoặc gõ nhu cầu, trợ lý gợi ý giờ trống': 'Speak or type; the assistant suggests a time',
  'Nhắc uống thuốc': 'Medication reminders', 'Đánh dấu liều đã uống trong ngày': "Mark today's doses as taken",
  'Khám và kê đơn': 'Examine and prescribe', 'Hàng đợi ưu tiên người từ 65 tuổi': 'Queue puts patients aged 65+ first',
  'Phân quyền người dùng': 'Manage user roles', 'Hệ thống luôn giữ ít nhất 1 Admin': 'The system always keeps at least 1 admin',
  'Kiosk đặt lịch tại sảnh': 'Lobby booking kiosk', 'Màn hình cảm ứng, in phiếu có mã QR': 'Touchscreen, prints a ticket with a QR code',
  'Máy check-in tại quầy': 'Front desk check-in', 'Y tá quét mã, tra cứu theo CCCD / SĐT': 'Nurse scans the code or looks up ID / phone',
  'Quản trị': 'Admin', 'Thiết bị tại bệnh viện': 'Hospital devices',
  'Kịch bản demo': 'Demo scenarios', '{n}/{total} đã thử': '{n}/{total} tried', ' (đã thử)': ' (tried)', '{label}, mở tab mới': '{label}, opens in a new tab',
  'Case study ICare': 'ICare case study', 'Prototype tương tác · Flutter & Firebase': 'Interactive prototype · Flutter & Firebase',
  'Chọn vai trò hoặc một kịch bản bên dưới. Dữ liệu là dữ liệu mẫu, chỉ lưu trên trình duyệt này.': 'Pick a role or a scenario below. All data is sample data, stored only in this browser.',
  'Xem app dưới vai trò': 'View the app as', 'Đặt lại dữ liệu': 'Reset data', 'Mã nguồn ↗': 'Source code ↗',
  'Vai trò': 'Role', 'Hướng dẫn, {n}/{total} luồng đã thử': 'Guide, {n}/{total} scenarios tried',
  'Hoàn thành: {label}': 'Completed: {label}', '{n}/{total} luồng đã thử': '{n}/{total} scenarios tried',
  'Chạm vào một kịch bản để đi thẳng tới màn hình đó.': 'Tap a scenario to go straight to that screen.',
  // page shell (index.html)
  'ICare — Demo tương tác app đặt lịch khám': 'ICare — Interactive clinic booking app demo',
  'Bản demo tương tác của ICare: đặt lịch khám 4 bước, chống trùng lịch, check-in QR, trợ lý giọng nói, bác sĩ khám & kê đơn, admin phân quyền.': 'Interactive ICare demo: 4-step booking, overlap protection, QR check-in, voice assistant, doctor exams and prescriptions, admin roles.',
  'Điều hướng chính': 'Main navigation',
  // bottom tabs
  'Trang chủ': 'Home', 'Lịch hẹn': 'Appointments', 'Trợ lý': 'Assistant', 'Thông báo': 'Notifications', 'Cá nhân': 'Profile',
  'Hàng đợi': 'Queue', 'Lịch làm việc': 'Schedule', 'Tổng quan': 'Overview', 'Người dùng': 'Users', 'Cấu hình': 'Settings',
  'tab|Lịch hẹn': 'Visits', 'tab|Thông báo': 'Alerts', 'tab|Bác sĩ': 'Doctors',
  // shared bits
  'Quay lại': 'Back', 'Bước {n} trên 4': 'Step {n} of 4', 'Chuyên khoa': 'Specialty', 'Thời gian': 'Time', 'Xác nhận': 'Confirm',
  'Đóng': 'Close', 'Tất cả': 'All', 'Nay': 'Today', '{n} tuổi': 'Age {n}', '{n} phút': '{n} min',
  '{n} thuốc': '{n} medicine{s}', '{n} lịch': '{n} visit{s}', '{x} · {day} lúc {time}': '{x} · {day} at {time}',
  '{spec} · {n} năm kinh nghiệm': '{spec} · {n} years of experience', 'Tạm nghỉ': 'Unavailable',
  // patient: home
  'Chào buổi sáng': 'Good morning', 'Chào buổi trưa': 'Good afternoon', 'Chào buổi chiều': 'Good afternoon', 'Chào buổi tối': 'Good evening',
  'Bác Nguyễn Văn An': 'Mr. Nguyễn Văn An', 'Thông báo, {n} chưa đọc': 'Notifications, {n} unread', 'Tìm bác sĩ, chuyên khoa…': 'Search doctors, specialties…',
  'Chọn chuyên khoa, bác sĩ và giờ khám chỉ trong 4 bước.': 'Choose a specialty, a doctor and a time in 4 steps.', 'Đặt ngay': 'Book now',
  'Tiện ích': 'Services', 'Đặt lịch': 'Book', 'Hồ sơ bệnh án': 'Medical records', 'Đơn thuốc': 'Prescriptions', 'Trợ lý ảo': 'Assistant', 'Hỗ trợ & SOS': 'Help & SOS',
  'Thuốc hôm nay · {n}/{total} liều': "Today's medicines · {n}/{total} doses", 'Tiếp theo {time} · {med}': 'Next {time} · {med}',
  'Bác đã uống đủ thuốc hôm nay': "You've taken all of today's doses", 'Bác sĩ nổi bật': 'Top doctors', 'Xem tất cả': 'See all',
  'Lịch hẹn sắp tới': 'Upcoming appointment', 'Số thứ tự <b>{q}</b> · {wait}': 'Queue number <b>{q}</b> · {wait}', 'Xem mã & số thứ tự': 'View code & queue number',
  // patient: booking
  'Đổi lịch': 'Reschedule', 'Bác cần khám chuyên khoa nào?': 'Which specialty do you need?', 'Chọn chuyên khoa để xem bác sĩ phù hợp.': 'Choose a specialty to see matching doctors.',
  '{n} bác sĩ': '{n} doctor{s}', 'Không biết chọn khoa nào? <b>Nói triệu chứng với trợ lý</b>, máy sẽ gợi ý giúp bác.': 'Not sure which specialty? <b>Tell the assistant your symptoms</b> and it will suggest one.',
  'Không tìm thấy bác sĩ phù hợp': 'No matching doctors found', 'Trống: {day} {time}': 'Next free: {day} {time}', 'Kín lịch 14 ngày': 'Fully booked for 14 days',
  'Chọn bác sĩ': 'Choose a doctor', 'Tìm bác sĩ': 'Find a doctor', 'Tên bác sĩ hoặc chuyên khoa': 'Doctor name or specialty',
  'đã có người đặt': 'already booked', 'đã qua': 'past', 'trùng lịch của bác': 'overlaps your booking', 'lịch hiện tại của bác': 'your current booking', 'còn trống': 'available',
  'Đổi lịch hẹn': 'Reschedule appointment', 'Chọn thời gian': 'Choose a time', 'Đổi': 'Change', 'Tháng {m}/{y}': '{month} {y}',
  '{n} giờ trống': '{n} free slot{s}', 'kín lịch': 'fully booked', '{n} trống': '{n} free', 'Kín': 'Full', 'Buổi sáng': 'Morning', 'Buổi chiều': 'Afternoon',
  'Còn trống': 'Available', 'Đã đặt / đã qua': 'Booked / past', 'Trùng lịch của bác': 'Overlaps your booking', 'Lịch hiện tại': 'Current booking',
  'Tiếp tục · {day} lúc {time}': 'Continue · {day} at {time}', 'Chọn một khung giờ còn trống': 'Choose an available time',
  'Sốt': 'Fever', 'Ho': 'Cough', 'Đau đầu': 'Headache', 'Tức ngực': 'Chest tightness', 'Chóng mặt': 'Dizziness', 'Mệt mỏi': 'Fatigue', 'Tái khám': 'Follow-up',
  'Xác nhận đổi lịch': 'Confirm new time', 'Ngày khám': 'Date', 'Giờ khám': 'Time', 'Địa điểm': 'Location', 'Phí khám': 'Fee',
  '{age} tuổi · BHYT ••••{bhyt} · ưu tiên người cao tuổi': 'Age {age} · Insurance ••••{bhyt} · Senior priority',
  'Triệu chứng (không bắt buộc)': 'Symptoms (optional)', 'Ví dụ: đau đầu, chóng mặt buổi sáng': 'For example: headache, dizzy in the morning',
  'Vui lòng đến trước 15 phút. Check-in bằng mã QR mở từ {n} phút trước giờ khám.': 'Please arrive 15 minutes early. QR check-in opens {n} minutes before your appointment.',
  'Xác nhận đặt lịch': 'Confirm booking', 'Đặt lịch thành công!': 'Appointment booked',
  'Mã lịch hẹn <b>{code}</b>. ICare sẽ nhắc bác trước giờ khám 1 tiếng.': 'Appointment code <b>{code}</b>. ICare will remind you 1 hour before.',
  'Đưa mã này vào máy quét tại quầy để check-in': 'Show this code to the scanner at the front desk to check in',
  'Xem lịch hẹn của tôi': 'View my appointments', 'Về trang chủ': 'Back to home',
  // patient: appointments, QR
  'Đặt lịch mới': 'New appointment', 'Sắp tới': 'Upcoming', 'Chưa có lịch hẹn sắp tới': 'No upcoming appointments', 'Không có lịch hẹn': 'No appointments',
  'Hủy': 'Cancel', 'Xem mã QR': 'View QR code', 'Mời bác vào <b>{room}</b> — bác sĩ đang khám cho bác.': 'Please go to <b>{room}</b>. Your exam has started.',
  'Xem kết quả': 'View results', 'Đặt lại': 'Book again',
  'Mã QR có chữ ký số, chỉ hợp lệ trong ngày khám và mở từ {n} phút trước giờ hẹn.': 'The QR code is digitally signed, valid only on the appointment day, and opens {n} minutes before your time.',
  'Mô phỏng quét tại máy check-in': 'Simulate a scan at the check-in kiosk', 'Mở máy check-in QR của bệnh viện': "Open the hospital's QR check-in kiosk",
  'Đã check-in · Số thứ tự <b>{q}</b><br>{wait} · {room}': 'Checked in · Queue number <b>{q}</b><br>{wait} · {room}',
  'Đến lượt bác — mời vào {room}.': "It's your turn. Please go to {room}.", 'Mã check-in': 'Check-in code',
  'Chưa đến giờ check-in. Máy mở check-in từ {time} (trước giờ khám {n} phút).': 'Check-in is not open yet. It opens at {time} ({n} minutes before your appointment).',
  'Lịch này vào {day}. Mã QR chỉ dùng được trong ngày khám — bác thử với lịch khám hôm nay nhé.': "This appointment is {day}. The QR code works only on the appointment day. Try it with today's appointment.",
  'Mã QR đã hết hạn vì lịch khám đã qua.': 'This QR code has expired because the appointment has passed.',
  'Lịch hẹn này đã bị hủy.': 'This appointment was cancelled.', 'Lịch này đã check-in trước đó (số {q}).': 'This appointment is already checked in (number {q}).',
  'Mã không hợp lệ.': 'Invalid code.',
  // patient: records, medicines, notifications, profile
  'Hồ sơ chỉ bác và bác sĩ điều trị được xem (phân quyền theo vai trò).': 'Only you and your treating doctor can view these records (role-based access).',
  'Th{m}': '{mon}', 'Chưa có hồ sơ khám': 'No medical records yet',
  'Huyết áp': 'Blood pressure', 'Mạch (lần/phút)': 'Pulse (bpm)', 'Lời dặn của bác sĩ': "Doctor's advice", '{dose} · {n} ngày': '{dose} · {n} days', 'Không kê thuốc.': 'No medicines prescribed.',
  'Thuốc của tôi': 'My medicines', 'Hôm nay, {d}': 'Today, {d}', 'Bác đã uống đủ thuốc hôm nay. Rất tốt!': "You've taken all of today's doses.",
  'Còn {n} liều cần uống. ICare sẽ nhắc đúng giờ.': '{n} dose{s} left today. ICare will remind you on time.',
  'Lịch uống hôm nay': "Today's schedule", 'Quá giờ': 'Overdue', 'Bỏ đánh dấu {med} lúc {time}': 'Unmark {med} at {time}', 'Đánh dấu đã uống {med} lúc {time}': 'Mark {med} at {time} as taken',
  'Thuốc đang dùng': 'Current medicines', 'Khi cần': 'As needed',
  'Đọc hết': 'Mark all read', 'Chưa đọc': 'Unread', 'Chưa có thông báo': 'No notifications yet',
  'Đã xác thực · Ưu tiên người cao tuổi': 'Verified · Senior priority', 'Tuổi': 'Age', 'Giới tính': 'Gender', 'Nhóm máu': 'Blood type', 'Dị ứng': 'Allergies',
  'Trợ lý giọng nói': 'Voice assistant', 'Đặt lại dữ liệu demo': 'Reset demo data',
  // voice assistant
  'Xin chào bác An! Bác cần đặt lịch khám gì ạ? Bác bấm nút micro rồi nói, ví dụ: “Đặt lịch khám tim mạch sáng mai”.': 'Hello, Mr. An. What would you like to book? Tap the microphone and speak, for example: “Book a cardiology visit tomorrow morning”.',
  'Trợ lý ICare': 'ICare assistant', 'Tắt đọc to câu trả lời': 'Turn off spoken replies', 'Bật đọc to câu trả lời': 'Turn on spoken replies',
  'Dừng nghe': 'Stop listening', 'Bấm để nói': 'Tap to speak', 'Đang nghe, bác cứ nói…': 'Listening…', 'Nhập hoặc bấm micro để nói': 'Type, or tap the mic to speak',
  'Câu hỏi cho trợ lý': 'Message to the assistant', 'Gửi': 'Send',
  'Đặt lịch khám tim mạch sáng mai': 'Book a cardiology visit tomorrow morning', 'Tôi bị ho và sốt, khám chiều nay': 'I have a cough and fever, this afternoon',
  'Khám răng thứ bảy lúc 9 giờ': 'Book a dentist on Saturday at 9am', 'Hủy lịch hẹn sắp tới': 'Cancel my next appointment',
  'Đã đặt {code}': 'Booked {code}', 'Chọn giờ khác': 'Choose another time', 'Hủy lịch': 'Cancel booking', 'Giữ lịch': 'Keep booking', 'done|Giữ lịch': 'Kept',
  'Dạ, bác muốn khám chuyên khoa nào ạ? Ví dụ: tim mạch, nội tổng quát, răng hàm mặt, mắt. Bác cũng có thể nói triệu chứng.': 'Which specialty do you need? For example: cardiology, general medicine, dentistry or ophthalmology. You can also describe your symptoms.',
  'Rất tiếc, khoa {spec} đã kín lịch 7 ngày tới. Bác thử chuyên khoa khác hoặc gọi tổng đài nhé.': 'Sorry, {spec} is fully booked for the next 7 days. Try another specialty or call the hotline.',
  '{reqDay} đã kín lịch.': '{date} is fully booked.', 'Lúc {time} đã có người đặt.': '{time} is already taken.',
  'Tôi tìm được lịch khám {spec} với {doc}, {day} lúc {time}. Bác bấm “Xác nhận” để đặt nhé.': 'I found an opening in {spec} with {doc} {day} at {time}. Tap “Confirm” to book it.',
  'Đặt qua trợ lý: “{text}”': 'Booked via the assistant: “{text}”',
  'Bác chưa có lịch hẹn nào có thể hủy.': 'You have no appointments that can be cancelled.',
  'Bác muốn hủy lịch với {doc}, {day} lúc {time} phải không ạ?': 'Do you want to cancel your appointment with {doc} {day} at {time}?',
  'Bác chưa có lịch hẹn sắp tới. Bác có muốn đặt lịch không ạ?': 'You have no upcoming appointments. Would you like to book one?',
  'Bác có {n} lịch hẹn sắp tới. Gần nhất là {day} lúc {time} với {doc}, {room}.': 'You have {n} upcoming appointment{s}. The next one is {day} at {time} with {doc}, {room}.',
  'Xin lỗi, tôi chưa nghe rõ. Bác thử nói: “Đặt lịch khám tim mạch sáng mai” nhé.': "Sorry, I didn't catch that. Try saying: “Book a cardiology visit tomorrow morning”.",
  'Trình duyệt chưa hỗ trợ nhận giọng nói': 'This browser does not support speech recognition',
  'Bác hãy gõ câu hỏi hoặc chọn câu gợi ý (Chrome hỗ trợ micro).': 'Type your request or pick a suggestion (Chrome supports the microphone).',
  'Chưa có quyền dùng micro': 'Microphone access is blocked', 'Hãy cho phép micro trong trình duyệt, hoặc gõ câu hỏi.': 'Allow the microphone in your browser, or type your request.',
  'Không nghe thấy giọng nói': 'No speech detected', 'Bác thử nói lại gần micro hơn nhé.': 'Try again closer to the microphone.',
  'Bác thử nói lại giờ khác nhé.': 'Try saying another time.',
  'Đã đặt xong! Mã lịch hẹn {code}, {day} lúc {time} với {doc}. Tôi sẽ nhắc bác trước 1 tiếng.': 'Done. Appointment code {code}, {day} at {time} with {doc}. I will remind you 1 hour before.',
  'Tôi đã hủy lịch hẹn. Khung giờ đó đã được mở lại cho người khác.': 'Your appointment is cancelled. The time slot is now open to other patients.',
  'Dạ, tôi giữ nguyên lịch hẹn cho bác.': 'OK, your appointment stays as it is.',
  // doctor
  'Ca trực hôm nay': "Today's shift", 'Nhận lịch': 'Accepting bookings', 'Lịch hôm nay': 'Scheduled', 'Đang chờ': 'Waiting', 'Đã khám': 'Seen',
  'Tiếp tục ca khám': 'Continue exam', 'Gọi bệnh nhân tiếp theo': 'Call next patient',
  'Hoàn tất ca đang khám trước khi gọi người tiếp theo.': 'Finish the current exam before calling the next patient.',
  'Ưu tiên người từ 65 tuổi, sau đó theo giờ check-in.': 'Patients aged 65+ go first, then by check-in time.',
  'Chưa có bệnh nhân check-in. Bệnh nhân check-in bằng QR sẽ xuất hiện ở đây ngay lập tức.': 'No patients have checked in yet. Patients who check in by QR appear here right away.',
  'Hàng đợi · đã check-in': 'Queue · checked in', 'Chưa check-in': 'Not checked in', 'Đã hoàn tất': 'Completed',
  'Ưu tiên': 'Priority', 'Bệnh nhân demo': 'Demo patient', 'Trễ hẹn': 'Late', 'Không ghi triệu chứng': 'No symptoms noted',
  'Ca khám đã hoàn tất và lưu vào hồ sơ bệnh án.': 'The exam is complete and saved to the medical record.',
  'Chẩn đoán *': 'Diagnosis *', 'Ví dụ: Tăng huyết áp độ 1': 'For example: Stage 1 hypertension', 'Lời dặn': 'Advice', 'Chế độ ăn, tái khám…': 'Diet, follow-up…',
  'Kê đơn thuốc': 'Prescription', 'Bỏ {med}': 'Remove {med}', 'Chưa có thuốc nào.': 'No medicines added.', 'Lưu ý dị ứng: {allergy}': 'Allergy: {allergy}',
  'Thuốc': 'Medicine', 'Liều dùng': 'Dose', 'Hoàn tất ca khám': 'Complete exam', 'Bắt đầu khám': 'Start exam',
  'Bệnh nhân chưa check-in. Bác sĩ vẫn có thể bắt đầu nếu bệnh nhân đã có mặt.': 'The patient has not checked in. You can still start if the patient is here.',
  'Ca khám': 'Exam', 'Dị ứng: <b>{allergy}</b>': 'Allergy: <b>{allergy}</b>', 'Triệu chứng: {sym}': 'Symptoms: {sym}',
  'Tiền sử khám': 'Visit history', 'Chưa có lần khám trước.': 'No previous visits.', 'Kết quả': 'Results',
  '1 viên × 2 lần/ngày': '1 tablet twice a day', 'Khi đau hoặc sốt': 'As needed for pain or fever', 'Đau thắt ngực ổn định': 'Stable angina',
  'Đã có lịch (đặt qua app)': 'Booked (via app)', 'Trống': 'Free', '{n}/{total} ca': '{n}/{total} slots',
  'Hồ sơ bác sĩ': 'Doctor profile', '{r} · {n} đánh giá': '{r} · {n} reviews', 'Nhận lịch hẹn mới': 'Accept new appointments',
  'Bệnh nhân đang đặt được lịch với bạn': 'Patients can book with you', 'Bệnh nhân sẽ thấy bạn đang “Tạm nghỉ”': 'Patients will see you as “Unavailable”',
  'Cơ sở': 'Facility', 'Phòng khám': 'Room', 'Mã bác sĩ': 'Doctor ID', 'Giới thiệu': 'About',
  // admin
  '{date} · cập nhật theo thời gian thực': '{date} · live updates', 'Lịch hẹn hôm nay': 'Appointments today', 'Bác sĩ hoạt động': 'Active doctors',
  'Tỉ lệ hủy lịch': 'Cancellation rate', 'Lịch hẹn 7 ngày tới': 'Appointments, next 7 days', 'Theo chuyên khoa (7 ngày)': 'By specialty (7 days)', 'Nhật ký hệ thống': 'System log',
  'Đang hoạt động': 'Active', 'Đã khóa': 'Locked', 'Kích hoạt tài khoản {name}': 'Enable account for {name}',
  'Ma trận quyền (RBAC)': 'Permission matrix (RBAC)', 'Quyền': 'Permission', 'BN': 'Pt', 'BS': 'Dr',
  'Đặt / hủy lịch của mình': 'Book / cancel own visits', 'Xem hồ sơ bệnh án': 'View medical records', 'Quét QR check-in': 'Scan check-in QR',
  'Quản lý người dùng': 'Manage users', 'Cấu hình khung giờ': 'Configure time slots', 'Xem báo cáo': 'View reports',
  'Quản lý bác sĩ': 'Manage doctors', '{spec} · {n} lịch hôm nay': '{spec} · {n} visit{s} today', 'Cho phép {name} nhận lịch': 'Allow {name} to take bookings',
  'Tắt một bác sĩ sẽ ẩn bác sĩ đó khỏi màn hình đặt lịch của bệnh nhân và kiosk ngay lập tức.': 'Turning off a doctor hides them from patient booking and the kiosk right away.',
  'Ca sáng': 'Morning shift', 'Ca chiều': 'Afternoon shift', 'Mở check-in QR': 'QR check-in opens', 'trước {n} phút': '{n} min before',
  'Khoảng cách giữa 2 lịch của 1 bệnh nhân': "Minimum gap between a patient's appointments", 'Nhắc lịch trước giờ khám': 'Reminder before appointment', '1 giờ': '1 hour',
  'Kiosk tự về màn hình chính': 'Kiosk returns to home screen', 'sau 60 giây': 'after 60 seconds',
  'Thời lượng mỗi ca khám': 'Appointment length', 'Áp dụng ngay cho app bệnh nhân và kiosk đặt lịch.': 'Applies immediately to the patient app and the booking kiosk.',
  // actions: toasts, sheets, audit log
  '<b>Trùng lịch.</b> Bác đã có lịch với {doc} lúc {time} {day}. Hai lịch khám phải cách nhau ít nhất {gap} phút.': '<b>Time conflict.</b> You already have an appointment with {doc} at {time} {day}. Appointments must be at least {gap} minutes apart.',
  'Khung giờ đã có người đặt': 'This time is already booked', 'Vui lòng chọn giờ khác còn trống.': 'Please choose another available time.',
  'Máy check-in QR (mô phỏng từ app)': 'QR check-in kiosk (simulated from the app)',
  'Hủy lịch hẹn?': 'Cancel appointment?', '{doc} · {day} lúc {time}. Khung giờ sẽ được mở lại cho người khác.': '{doc} · {day} at {time}. The time slot will be released to other patients.',
  'Hỗ trợ': 'Support', 'Tổng đài chăm sóc bệnh nhân hoạt động 24/7.': 'The patient care hotline is open 24/7.', 'Gọi tổng đài 1900 0000': 'Call hotline 1900 0000',
  'Gọi cấp cứu khẩn cấp (SOS)': 'Call emergency services (SOS)', 'Bản demo không thực hiện cuộc gọi thật.': 'This demo does not place real calls.',
  'Kích hoạt SOS': 'Triggered SOS', 'Đã gửi tín hiệu SOS (mô phỏng)': 'SOS sent (simulated)',
  'Vị trí và hồ sơ y tế đã chia sẻ với bệnh viện gần nhất.': 'Your location and medical record were shared with the nearest hospital.',
  'Đang kết nối tổng đài… (mô phỏng)': 'Connecting to the hotline… (simulated)', 'Thời gian chờ dự kiến dưới 1 phút.': 'Expected wait under 1 minute.',
  'Mở nhận lịch mới': 'Opened for new bookings', 'Tạm nghỉ nhận lịch': 'Paused new bookings', 'Đã mở nhận lịch': 'Accepting bookings', 'Đã chuyển sang tạm nghỉ': 'Set to unavailable',
  'Bệnh nhân đặt được lịch với bạn.': 'Patients can book with you.', 'Bệnh nhân không thể đặt lịch mới với bạn.': 'Patients cannot book new appointments with you.',
  'Gọi {q} — {name}': 'Called {q} — {name}', 'Đến lượt khám của bác': "It's your turn", 'Mời bác vào {room}.': 'Please go to {room}.',
  'Mời {q} · {name}': 'Calling {q} · {name}', 'Vào {room}. Màn hình chờ và app bệnh nhân đã cập nhật.': 'Sent to {room}. The waiting-room screen and patient app are updated.',
  'Bắt đầu khám {code}': 'Started exam {code}', 'Thuốc đã có trong đơn': 'Already in the prescription',
  'Vui lòng nhập chẩn đoán trước khi hoàn tất.': 'Enter a diagnosis before completing the exam.', 'Theo đơn {doc}': 'Prescribed by {doc}',
  'Kết quả khám đã có': 'Exam results are ready', '{doc} đã cập nhật chẩn đoán “{dx}”.': '{doc} updated your diagnosis: “{dx}”.',
  '{doc} đã cập nhật chẩn đoán “{dx}” và {n} thuốc.': '{doc} updated your diagnosis (“{dx}”) and prescribed {n} medicine{s}.',
  'Hoàn tất ca khám {code}, kê {n} thuốc': 'Completed exam {code}, prescribed {n} medicine{s}', 'Đã lưu hồ sơ bệnh án': 'Medical record saved',
  'Mở khóa tài khoản {name}': 'Unlocked account {name}', 'Khóa tài khoản {name}': 'Locked account {name}', 'Đã kích hoạt': 'Account enabled', 'Đã khóa tài khoản': 'Account locked',
  'Đổi thời lượng ca khám thành {n} phút': 'Changed appointment length to {n} min', 'Đã cập nhật khung giờ': 'Time slots updated',
  'Mỗi ca khám {n} phút — áp dụng ngay cho app và kiosk.': 'Each appointment is {n} min. Applies now to the app and kiosk.',
  'Đã đặt lại dữ liệu demo': 'Demo data reset', 'Mọi thao tác trước đó đã được xóa.': 'All previous changes were cleared.',
  'Không thể đổi vai trò': 'Cannot change role', 'Hệ thống phải còn ít nhất 1 Admin.': 'The system must keep at least 1 admin.',
  'Đổi vai trò {name}: {from} → {to}': 'Changed role of {name}: {from} → {to}', 'Đã cập nhật phân quyền': 'Permissions updated',
});
// Same Vietnamese text, different English by context: EN['ctx|text'] wins ('Bác sĩ' is "Doctor" as a role, "Doctors" as a tab).
const tc = (ctx, s) => (LANG === 'en' && Object.hasOwn(EN, `${ctx}|${s}`) ? EN[`${ctx}|${s}`] : t(s));
const pl = n => (n === 1 ? '' : 's'); // English plural suffix, passed as {s} (the Vietnamese text has no {s})

const DOC_ME = 'd1'; // the doctor account shown in the Doctor role
const ROLES = [['patient', t('Bệnh nhân'), 'user'], ['doctor', t('Bác sĩ'), 'steth'], ['admin', t('Admin'), 'shield']];
const ROLE_DESC = {
  patient: t('Đang đăng nhập: Bác Nguyễn Văn An, 68 tuổi.'),
  doctor: t('Đang đăng nhập: BS. Trần Minh Khoa, khoa Tim mạch.'),
  admin: t('Đang đăng nhập: Quản trị viên phòng khám.'),
};
// Demo scenarios: label = what to do, note = the business rule it shows.
const TASKS = [
  { id: 'book', role: 'patient', label: t('Đặt lịch khám'), note: t('Chuyên khoa → bác sĩ → giờ khám → xác nhận') },
  { id: 'conflict', role: 'patient', label: t('Chặn lịch trùng giờ'), note: () => { const a = futureBooked(); return a ? t('Chọn {day} {time}, trùng lịch đã có', { day: relDay(a.date).toLowerCase(), on: onDay(a.date), time: a.time }) : t('Hai lịch phải cách nhau ít nhất 30 phút'); } },
  { id: 'checkin', role: 'patient', label: t('Check-in bằng mã QR'), note: t('Mở trước giờ hẹn 60 phút, cấp số thứ tự') },
  { id: 'voice', role: 'patient', label: t('Đặt lịch bằng giọng nói'), note: t('Nói hoặc gõ nhu cầu, trợ lý gợi ý giờ trống') },
  { id: 'med', role: 'patient', label: t('Nhắc uống thuốc'), note: t('Đánh dấu liều đã uống trong ngày') },
  { id: 'exam', role: 'doctor', label: t('Khám và kê đơn'), note: t('Hàng đợi ưu tiên người từ 65 tuổi') },
  { id: 'admin', role: 'admin', label: t('Phân quyền người dùng'), note: t('Hệ thống luôn giữ ít nhất 1 Admin') },
  { id: 'kiosk', role: 'device', label: t('Kiosk đặt lịch tại sảnh'), note: t('Màn hình cảm ứng, in phiếu có mã QR'), href: 'kiosk/index.html' },
  { id: 'qr', role: 'device', label: t('Máy check-in tại quầy'), note: t('Y tá quét mã, tra cứu theo CCCD / SĐT'), href: 'checkin/index.html' },
];
const TASK_GROUPS = [['patient', t('Bệnh nhân')], ['doctor', t('Bác sĩ')], ['admin', t('Quản trị')], ['device', t('Thiết bị tại bệnh viện')]];
// First booked visit whose time is still ahead (a same-day slot that already passed cannot demo the conflict rule).
const futureBooked = () => upcomingOf('p1').find(x => x.status === 'booked' && (x.date > today() || toMin(x.time) > nowMin()));
const MED_CATALOG = ['Amlodipine 5mg', 'Atorvastatin 20mg', 'Bisoprolol 2.5mg', 'Aspirin 81mg', 'Paracetamol 500mg', 'Omeprazole 20mg', 'Metformin 500mg', 'Cetirizine 10mg'];
const DOSES = [
  { l: t('1 viên buổi sáng'), times: ['07:00'] },
  { l: t('1 viên buổi tối'), times: ['21:00'] },
  { l: t('1 viên × 2 lần/ngày'), times: ['07:00', '19:00'] },
  { l: t('Khi đau hoặc sốt'), times: [] },
];
const DX_SUGGEST = ['Tăng huyết áp độ 1', 'Rối loạn lipid máu', 'Rung nhĩ kịch phát', 'Đau thắt ngực ổn định'].map(x => t(x));
const PERMS = [
  [t('Đặt / hủy lịch của mình'), 1, 0, 0, 0],
  [t('Xem hồ sơ bệnh án'), 1, 1, 0, 0],
  [t('Khám và kê đơn'), 0, 1, 0, 0],
  [t('Quét QR check-in'), 0, 0, 0, 1],
  [t('Quản lý người dùng'), 0, 0, 1, 0],
  [t('Cấu hình khung giờ'), 0, 0, 1, 0],
  [t('Xem báo cáo'), 0, 0, 1, 0],
];
// Voice suggestions: in English these are phrases parseUtter() understands.
const SUGGEST = ['Đặt lịch khám tim mạch sáng mai', 'Tôi bị ho và sốt, khám chiều nay', 'Khám răng thứ bảy lúc 9 giờ', 'Xem lịch hẹn của tôi', 'Hủy lịch hẹn sắp tới'].map(x => t(x));
const HIDE_TABBAR = new Set(['book-spec', 'book-doc', 'book-time', 'book-confirm', 'booked', 'exam']);
const isMobile = () => matchMedia('(max-width: 860px)').matches;

/* ---------- UI state (not persisted) ---------- */
let role = new URLSearchParams(location.search).get('role') || sessionStorage.getItem('icare-role') || 'patient';
if (!ROLES.some(r => r[0] === role)) role = 'patient';
const nav = { patient: [{ s: 'home' }], doctor: [{ s: 'queue' }], admin: [{ s: 'overview' }] };
let bk = {};           // booking draft
let q = '', docSpec = '', slotMsg = '', apptTab = 'up', userFilter = 'all', schedDay = null;
let chat = null, va = { pending: null }, tts = true, rec = null;
const drafts = {};     // doctor exam drafts by appointment id

const cur = () => nav[role][nav[role].length - 1];
function go(s, p = {}) { nav[role].push({ s, ...p }); render(true); }
function back() { if (nav[role].length > 1) nav[role].pop(); render(true); }
function tab(s) { nav[role] = [{ s }]; render(true); }
function switchTo(r, stack) {
  role = r; sessionStorage.setItem('icare-role', r);
  const u = new URL(location.href); u.searchParams.set('role', r); // keep ?lang= and the hash
  history.replaceState(null, '', u.href);
  if (stack) nav[r] = stack;
  closeSheet(); render(true);
}
const toast = (t, b, i, tone) => toastIn($('#toasts'), t, b, i, tone);
window.onNotify = n => { if (role === 'patient') toast(n.title, n.body, n.icon); };
window.onDone = id => { if (isMobile()) { const task = TASKS.find(x => x.id === id); setTimeout(() => toast(t('Hoàn thành: {label}', { label: task.label }), t('{n}/{total} luồng đã thử', { n: doneCount(), total: TASKS.length }), 'check', 'ok'), 600); } };
const doneCount = () => TASKS.filter(x => S.done[x.id]).length;

/* ---------- shared bits ---------- */
const header = (title, { back: showBack = true, right = '' } = {}) =>
  `<header class="hdr">${showBack ? `<button class="icon-btn" data-act="back" aria-label="${t('Quay lại')}">${I.chevL}</button>` : '<span></span>'}<h1>${title}</h1>${right || '<span></span>'}</header>`;
const empty = (icon, text, btn = '') => `<div class="empty"><span>${icon}</span><p>${text}</p>${btn}</div>`;
const badge = st => { const [l, c] = STATUS[st]; return `<span class="badge ${c}">${l}</span>`; };
const steps = n => `<div class="steps" aria-label="${t('Bước {n} trên 4', { n })}">${[t('Chuyên khoa'), t('Bác sĩ'), t('Thời gian'), t('Xác nhận')].map((l, i) => `<div class="${i < n ? 'on' : ''} ${i === n - 1 ? 'cur' : ''}"><i></i><span>${l}</span></div>`).join('')}</div>`;
const findAppt = id => S.appts.find(a => a.id === id);
const ageText = n => t('{n} tuổi', { n });
const medCount = n => t('{n} thuốc', { n, s: pl(n) });

/* ================= PATIENT ================= */
function vHome() {
  const h = new Date().getHours();
  const greet = t(h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối');
  const next = upcomingOf('p1')[0];
  const unread = S.notifs.filter(n => !n.read).length;
  const fn = (img, label, act, arg, tint) => `<button class="fn" data-act="${act}" data-arg="${arg}"><span class="ic" style="background:${tint}"><img src="img/${img}.webp" alt=""></span>${label}</button>`;
  const T = today(), taken = S.taken[T] || [];
  const doses = S.meds.flatMap(m => m.times.map(tm => ({ m, t: tm, key: m.id + '@' + tm }))).sort((a, b) => a.t.localeCompare(b.t));
  const nDone = doses.filter(x => taken.includes(x.key)).length;
  const nextDose = doses.find(x => !taken.includes(x.key));
  return `<section class="home-top">
    <div class="home-hdr">
      <img src="img/logo.webp" alt="ICare" class="home-logo">
      <div class="home-hello grow"><p>${greet},</p><h1>${t('Bác Nguyễn Văn An')}</h1></div>
      <button class="icon-btn round" data-act="tab" data-arg="notifs" aria-label="${t('Thông báo, {n} chưa đọc', { n: unread })}">${I.bell}${unread ? `<span class="dot">${unread}</span>` : ''}</button>
    </div>
    <button class="search" data-act="browse">${I.search}<span>${t('Tìm bác sĩ, chuyên khoa…')}</span></button>
  </section>
  <section class="pad">
    <div class="banner"><div class="grow" style="position:relative;z-index:1"><h2>${t('Đặt lịch khám')}</h2><p>${t('Chọn chuyên khoa, bác sĩ và giờ khám chỉ trong 4 bước.')}</p><button class="btn white sm" data-act="startBooking">${t('Đặt ngay')} ${I.arrowR}</button></div><div class="banner-ic">${I.calendar}</div></div>
    ${next ? upcomingCard(next) : ''}
    <div class="sec-title"><h2>${t('Tiện ích')}</h2></div>
    <div class="fn-grid">
      ${fn('book_appointment', t('Đặt lịch'), 'startBooking', '', '#E3F2FD')}
      ${fn('appointment_history', t('Lịch hẹn'), 'tab', 'appts', '#EDE7F6')}
      ${fn('medical_records', t('Hồ sơ bệnh án'), 'go', 'records', '#E0F2F1')}
      ${fn('invoice', t('Đơn thuốc'), 'go', 'meds', '#FCE4EC')}
      ${fn('chatbot', t('Trợ lý ảo'), 'tab', 'assistant', '#FFF3E0')}
      ${fn('customer_support', t('Hỗ trợ & SOS'), 'support', '', '#E8EAF6')}
    </div>
    <button class="card row mt" data-act="go" data-arg="meds"><span class="ic-sq" style="background:#EDE9FE;color:#6D28D9">${I.pill}</span><span class="grow" style="min-width:0"><span class="t1 block">${t('Thuốc hôm nay · {n}/{total} liều', { n: nDone, total: doses.length })}</span><span class="t2 block ell">${nextDose ? t('Tiếp theo {time} · {med}', { time: nextDose.t, med: nextDose.m.name }) : t('Bác đã uống đủ thuốc hôm nay')}</span></span>${I.chevR}</button>
    <div class="sec-title"><h2>${t('Bác sĩ nổi bật')}</h2><button class="link" data-act="browse">${t('Xem tất cả')}</button></div>
    <div class="hscroll">${DOCTORS.filter(d => flags(d.id).active).slice(0, 6).map(d => `<button class="mini-doc" data-act="quickDoc" data-arg="${d.id}">${avatar(d, 'av md')}<b>${d.name.replace(DR, '')}</b><small>${specById(d.spec).name}</small><span class="rate">${I.star}${d.rating}</span></button>`).join('')}</div>
  </section>`;
}
function upcomingCard(a) {
  const d = docById(a.doctorId);
  return `<div class="sec-title"><h2>${t('Lịch hẹn sắp tới')}</h2><button class="link" data-act="tab" data-arg="appts">${t('Tất cả')}</button></div>
  <article class="card"><div class="row">${avatar(d)}<div class="grow"><div class="t1">${d.name}</div><div class="t2">${specById(d.spec).name}</div></div>${badge(a.status)}</div>
    <div class="up-when"><span>${I.calendar}${relDay(a.date)}</span><span>${I.clock}${a.time}</span><span>${I.pin}${d.room.split(' · ')[0]}</span></div>
    ${a.status === 'checked_in' ? `<div class="alert ok mt">${I.check}<span>${t('Số thứ tự <b>{q}</b> · {wait}', { q: queueLabel(a), wait: waitText(a) })}</span></div>` : ''}
    <button class="btn soft block sm mt" data-act="openQR" data-arg="${a.id}">${I.qr} ${a.status === 'booked' ? t('Mã QR check-in') : t('Xem mã & số thứ tự')}</button></article>`;
}

function startBooking(preset = {}) {
  bk = { ...preset }; slotMsg = ''; q = ''; docSpec = preset.spec || '';
  nav.patient = [{ s: 'home' }, { s: bk.doctorId ? 'book-time' : 'book-spec' }];
  if (role !== 'patient') switchTo('patient'); else render(true);
}
function vBookSpec() {
  return header(bk.rescheduleId ? t('Đổi lịch') : t('Đặt lịch khám')) + steps(1) + `<div class="pad">
    <h2 class="h2">${t('Bác cần khám chuyên khoa nào?')}</h2><p class="sub">${t('Chọn chuyên khoa để xem bác sĩ phù hợp.')}</p>
    <div class="spec-grid">${SPECS.map(s => { const n = DOCTORS.filter(d => d.spec === s.id && flags(d.id).active).length; return `<button class="spec" data-act="pickSpec" data-arg="${s.id}"><span class="ic" style="background:${s.tint};color:${s.color}">${I[s.icon]}</span><b>${s.name}</b><small>${t('{n} bác sĩ', { n, s: pl(n) })}</small></button>`; }).join('')}</div>
    <button class="alert info mt" data-act="tab" data-arg="assistant">${I.mic}<span>${t('Không biết chọn khoa nào? <b>Nói triệu chứng với trợ lý</b>, máy sẽ gợi ý giúp bác.')}</span></button>
  </div>`;
}
function doctorList() {
  const list = DOCTORS.filter(d => flags(d.id).active && (!docSpec || d.spec === docSpec) && (!q || norm(d.name + ' ' + specById(d.spec).name).includes(norm(q))));
  if (!list.length) return empty(I.search, t('Không tìm thấy bác sĩ phù hợp'));
  return list.map(d => {
    const nf = bookable(d.id) ? nextFree(d.id) : null;
    return `<button class="card doc" data-act="pickDoc" data-arg="${d.id}" ${bookable(d.id) ? '' : 'disabled'}>${avatar(d, 'av lg')}
      <span class="grow"><span class="t1 block">${d.name}</span><span class="t2 block">${t('{spec} · {n} năm kinh nghiệm', { spec: specById(d.spec).name, n: d.exp })}</span>
      <span class="doc-meta">${I.star}<b>${d.rating}</b>(${d.reviews}) · ${d.hospital}</span>
      <span class="doc-foot">${nf ? `<span class="badge b-green">${t('Trống: {day} {time}', { day: relDay(nf.date), time: nf.time })}</span>` : `<span class="badge b-gray">${flags(d.id).available ? t('Kín lịch 14 ngày') : t('Tạm nghỉ')}</span>`}<b class="fee">${money(d.fee)}</b></span></span></button>`;
  }).join('');
}
function vDoctors(p) {
  const booking = p.s === 'book-doc';
  return header(booking ? t('Chọn bác sĩ') : t('Tìm bác sĩ')) + (booking ? steps(2) : '') + `<div class="pad">
    <label class="search">${I.search}<input data-in="q" value="${esc(q)}" placeholder="${t('Tên bác sĩ hoặc chuyên khoa')}" aria-label="${t('Tìm bác sĩ')}"></label>
    <div class="chips mt" style="margin-left:-16px;margin-right:-16px;padding:0 16px 4px">${[['', t('Tất cả')], ...SPECS.map(s => [s.id, s.name])].map(([id, n]) => `<button class="chip ${docSpec === id ? 'on' : ''}" data-act="chipSpec" data-arg="${id}">${n}</button>`).join('')}</div>
    <div id="doc-list" class="stack mt">${doctorList()}</div></div>`;
}
function vBookTime() {
  const d = docById(bk.doctorId);
  if (!d) return vBookSpec();
  const days = Array.from({ length: 14 }, (_, i) => dkey(addDays(i)));
  if (!bk.date) bk.date = days.find(k => freeCount(d.id, k) > 0) || days[0];
  const slots = daySlots();
  const slotBtn = tm => {
    const st = slotState(d.id, bk.date, tm, bk.rescheduleId), on = bk.time === tm;
    const lab = t({ taken: 'đã có người đặt', past: 'đã qua', conflict: 'trùng lịch của bác', mine: 'lịch hiện tại của bác', free: 'còn trống' }[st]);
    return `<button class="slot ${st} ${on ? 'on' : ''}" data-act="pickTime" data-arg="${tm}" data-st="${st}" aria-label="${tm}, ${lab}" aria-pressed="${on}" ${st === 'past' ? 'disabled' : ''}>${tm}</button>`;
  };
  const dt = fromKey(bk.date);
  return header(bk.rescheduleId ? t('Đổi lịch hẹn') : t('Chọn thời gian')) + steps(3) + `<div class="pad">
    <div class="card row">${avatar(d)}<div class="grow"><div class="t1">${d.name}</div><div class="t2">${specById(d.spec).name} · ${d.room}</div></div><button class="link" data-act="back">${t('Đổi')}</button></div>
    <div class="sec-title"><h2>${t('Tháng {m}/{y}', { m: dt.getMonth() + 1, y: dt.getFullYear(), month: dt.toLocaleString('en-US', { month: 'long' }) })}</h2></div>
    <div class="dates">${days.map(k => { const x = fromKey(k), n = freeCount(d.id, k); return `<button class="date ${k === bk.date ? 'on' : ''} ${n ? '' : 'full'}" data-act="pickDate" data-arg="${k}" aria-pressed="${k === bk.date}" aria-label="${fmtFull(k)}, ${n ? t('{n} giờ trống', { n, s: pl(n) }) : t('kín lịch')}"><small>${k === today() ? t('Nay') : WD[x.getDay()]}</small><b>${x.getDate()}</b><em>${n ? t('{n} trống', { n }) : t('Kín')}</em></button>`; }).join('')}</div>
    <div id="slot-msg" class="mt">${slotMsg}</div>
    <h3 class="h3">${I.sun} ${t('Buổi sáng')}</h3><div class="slots">${slots.filter(tm => toMin(tm) < 720).map(slotBtn).join('')}</div>
    <h3 class="h3">${I.cloudSun} ${t('Buổi chiều')}</h3><div class="slots">${slots.filter(tm => toMin(tm) >= 720).map(slotBtn).join('')}</div>
    <div class="legend"><span><i style="background:#fff;border:1.5px solid #CFE0F5"></i>${t('Còn trống')}</span><span><i style="background:#E2E8F0"></i>${t('Đã đặt / đã qua')}</span><span><i style="background:#FEF3C7;border:1.5px solid #FCD34D"></i>${t('Trùng lịch của bác')}</span><span><i style="background:#DCFCE7;border:1.5px solid #86EFAC"></i>${t('Lịch hiện tại')}</span></div>
  </div>
  <div class="cta"><button class="btn primary block" data-act="toConfirm" ${bk.time ? '' : 'disabled'}>${bk.time ? t('Tiếp tục · {day} lúc {time}', { day: relDay(bk.date), time: bk.time }) : t('Chọn một khung giờ còn trống')}</button></div>`;
}
function vBookConfirm() {
  const d = docById(bk.doctorId), p = patient('p1');
  const QUICK = ['Sốt', 'Ho', 'Đau đầu', 'Tức ngực', 'Chóng mặt', 'Mệt mỏi', 'Tái khám'].map(x => t(x));
  const parts = (bk.symptoms || '').split(/,\s*/).filter(Boolean);
  return header(bk.rescheduleId ? t('Xác nhận đổi lịch') : t('Xác nhận')) + steps(4) + `<div class="pad">
    <div class="card"><div class="row">${avatar(d)}<div class="grow"><div class="t1">${d.name}</div><div class="t2">${specById(d.spec).name}</div></div></div>
      <dl class="sum"><div><dt>${t('Ngày khám')}</dt><dd>${fmtFull(bk.date)}</dd></div><div><dt>${t('Giờ khám')}</dt><dd>${bk.time}</dd></div><div><dt>${t('Địa điểm')}</dt><dd>${d.hospital}<br>${d.room}</dd></div><div><dt>${t('Phí khám')}</dt><dd>${money(d.fee)}</dd></div></dl></div>
    <div class="card mt row">${pAvatar(p, 'av sm')}<div class="grow"><div class="t1">${p.name}</div><div class="t2">${t('{age} tuổi · BHYT ••••{bhyt} · ưu tiên người cao tuổi', { age: p.age, bhyt: p.bhyt.slice(-4) })}</div></div></div>
    ${bk.rescheduleId ? '' : `<label class="field mt"><span>${t('Triệu chứng (không bắt buộc)')}</span><textarea class="input" data-in="sym" rows="3" placeholder="${t('Ví dụ: đau đầu, chóng mặt buổi sáng')}">${esc(bk.symptoms || '')}</textarea></label>
    <div class="chips wrap">${QUICK.map(x => `<button class="chip ${parts.includes(x) ? 'on' : ''}" data-act="addSym" data-arg="${x}" aria-pressed="${parts.includes(x)}">${x}</button>`).join('')}</div>`}
    <div class="alert info mt">${I.clock}<span>${t('Vui lòng đến trước 15 phút. Check-in bằng mã QR mở từ {n} phút trước giờ khám.', { n: EARLY_CHECKIN_MIN })}</span></div>
  </div><div class="cta"><button class="btn primary block" data-act="confirmBook">${bk.rescheduleId ? t('Xác nhận đổi lịch') : t('Xác nhận đặt lịch')}</button></div>`;
}
function vBooked(p) {
  const a = findAppt(p.id), d = docById(a.doctorId);
  return `<div class="pad center">
    <div class="success">${I.check}</div>
    <h1 class="h2">${p.re ? t('Đã đổi lịch hẹn') : t('Đặt lịch thành công!')}</h1>
    <p class="sub">${t('Mã lịch hẹn <b>{code}</b>. ICare sẽ nhắc bác trước giờ khám 1 tiếng.', { code: a.code })}</p>
    <div class="card mt" style="text-align:left"><div class="row">${avatar(d)}<div class="grow"><div class="t1">${d.name}</div><div class="t2">${specById(d.spec).name}</div></div></div>
      <div class="up-when"><span>${I.calendar}${relDay(a.date)}</span><span>${I.clock}${a.time}</span><span>${I.pin}${d.room.split(' · ')[0]}</span></div></div>
    <div class="card mt"><div class="qr">${qrSvg(a.code)}</div><p class="sub">${t('Đưa mã này vào máy quét tại quầy để check-in')}</p></div>
    <div class="stack mt"><button class="btn primary block" data-act="tab" data-arg="appts">${t('Xem lịch hẹn của tôi')}</button><button class="btn ghost block" data-act="tab" data-arg="home">${t('Về trang chủ')}</button></div>
  </div>`;
}

function vAppts() {
  const mine = S.appts.filter(a => a.patientId === 'p1');
  const groups = {
    up: upcomingOf('p1'),
    done: mine.filter(a => a.status === 'completed').sort(byWhen).reverse(),
    cancel: mine.filter(a => a.status === 'cancelled').sort(byWhen).reverse(),
  };
  const list = groups[apptTab];
  return header(t('Lịch hẹn'), { back: false, right: `<button class="icon-btn" data-act="startBooking" aria-label="${t('Đặt lịch mới')}">${I.plus}</button>` }) + `<div class="pad">
    <div class="seg" role="tablist">${[['up', t('Sắp tới')], ['done', t('Hoàn thành')], ['cancel', t('Đã hủy')]].map(([k, l]) => `<button role="tab" aria-selected="${apptTab === k}" class="${apptTab === k ? 'on' : ''}" data-act="apptTab" data-arg="${k}">${l}<span class="cnt">${groups[k].length}</span></button>`).join('')}</div>
    <div class="stack mt">${list.length ? list.map(apptCard).join('') : empty(I.calendar, apptTab === 'up' ? t('Chưa có lịch hẹn sắp tới') : t('Không có lịch hẹn'), apptTab === 'up' ? `<button class="btn primary sm" data-act="startBooking">${I.plus} ${t('Đặt lịch khám')}</button>` : '')}</div>
  </div>`;
}
function apptCard(a) {
  const d = docById(a.doctorId);
  const b = (act, arg, label, cls) => `<button class="btn ${cls} sm" data-act="${act}" data-arg="${arg}">${label}</button>`;
  let extra = '', acts = '';
  if (a.status === 'booked') acts = b('openQR', a.id, `${I.qr} Check-in`, 'primary') + b('reschedule', a.id, t('Đổi lịch'), 'ghost') + b('askCancel', a.id, t('Hủy'), 'danger');
  if (a.status === 'checked_in') { extra = `<div class="alert ok mt">${I.check}<span>${t('Số thứ tự <b>{q}</b> · {wait}', { q: queueLabel(a), wait: waitText(a) })}</span></div>`; acts = b('openQR', a.id, t('Xem mã QR'), 'ghost'); }
  if (a.status === 'in_exam') extra = `<div class="alert info mt">${I.steth}<span>${t('Mời bác vào <b>{room}</b> — bác sĩ đang khám cho bác.', { room: d.room })}</span></div>`;
  if (a.status === 'completed') acts = (a.recordId ? b('openRecord', a.recordId, t('Xem kết quả'), 'soft') : '') + b('rebook', a.doctorId, t('Đặt lại'), 'ghost');
  if (a.status === 'cancelled') acts = b('rebook', a.doctorId, t('Đặt lại'), 'ghost');
  return `<article class="card appt"><div class="row">${avatar(d)}<div class="grow"><div class="t1">${d.name}</div><div class="t2">${specById(d.spec).name} · ${a.code}</div></div>${badge(a.status)}</div>
    <div class="meta"><span class="pill">${I.calendar}${relDay(a.date)}</span><span class="pill">${I.clock}${a.time}</span><span class="pill">${I.pin}${d.room.split(' · ')[0]}</span></div>
    ${a.symptoms ? `<p class="note">“${esc(a.symptoms)}”</p>` : ''}${extra}${acts ? `<div class="actions">${acts}</div>` : ''}</article>`;
}
function openQR(id) {
  const a = findAppt(id), d = docById(a.doctorId);
  const res = sheetMsg;
  sheetMsg = '';
  let body = '';
  if (a.status === 'booked') body = `${res}<div class="alert info">${I.shieldOk}<span>${t('Mã QR có chữ ký số, chỉ hợp lệ trong ngày khám và mở từ {n} phút trước giờ hẹn.', { n: EARLY_CHECKIN_MIN })}</span></div>
    <button class="btn primary block mt" data-act="checkin" data-arg="${a.id}">${I.qr} ${t('Mô phỏng quét tại máy check-in')}</button>
    <a class="btn ghost block mt" href="checkin/index.html" target="_blank" rel="noopener">${t('Mở máy check-in QR của bệnh viện')} ${I.arrowR}</a>`;
  else if (a.status === 'checked_in') body = `<div class="alert ok">${I.check}<span>${t('Đã check-in · Số thứ tự <b>{q}</b><br>{wait} · {room}', { q: queueLabel(a), wait: waitText(a), room: d.room })}</span></div>`;
  else if (a.status === 'in_exam') body = `<div class="alert info">${I.steth}<span>${t('Đến lượt bác — mời vào {room}.', { room: d.room })}</span></div>`;
  sheet(`<h2>${t('Mã check-in')}</h2><p class="sub">${t('{x} · {day} lúc {time}', { x: d.name, day: relDay(a.date), time: a.time })}</p>
    <div class="qr" style="margin-top:14px">${qrSvg(a.code)}</div><p class="code">${a.code}</p><div class="mt">${body}</div>
    <button class="btn ghost block mt" data-act="closeSheet">${t('Đóng')}</button>`);
}
let sheetMsg = '';
const CHECKIN_ERR = {
  early: a => t('Chưa đến giờ check-in. Máy mở check-in từ {time} (trước giờ khám {n} phút).', { time: hhmm(toMin(a.time) - EARLY_CHECKIN_MIN), n: EARLY_CHECKIN_MIN }),
  wrong_day: a => t('Lịch này vào {day}. Mã QR chỉ dùng được trong ngày khám — bác thử với lịch khám hôm nay nhé.', { day: onDay(a.date) }),
  expired: () => t('Mã QR đã hết hạn vì lịch khám đã qua.'),
  cancelled: () => t('Lịch hẹn này đã bị hủy.'),
  already: a => t('Lịch này đã check-in trước đó (số {q}).', { q: queueLabel(a) }),
  invalid: () => t('Mã không hợp lệ.'),
};

function vRecords() {
  const list = S.records.filter(r => r.patientId === 'p1').sort((a, b) => b.date.localeCompare(a.date));
  return header(t('Hồ sơ bệnh án')) + `<div class="pad"><div class="alert info">${I.shieldOk}<span>${t('Hồ sơ chỉ bác và bác sĩ điều trị được xem (phân quyền theo vai trò).')}</span></div><div class="stack mt">${list.length ? list.map(r => {
    const d = docById(r.doctorId), x = fromKey(r.date);
    return `<button class="card rec" data-act="openRecord" data-arg="${r.id}"><span class="rec-date"><b>${pad(x.getDate())}</b><small>${t('Th{m}', { m: x.getMonth() + 1, mon: MON[x.getMonth()] })}</small></span><span class="grow"><span class="t1 block">${esc(r.diagnosis)}</span><span class="t2 block">${d.name} · ${specById(d.spec).name}</span>${r.rx.length ? `<span class="badge b-violet" style="margin-top:6px">${I.pill} ${medCount(r.rx.length)}</span>` : ''}</span>${I.chevR}</button>`;
  }).join('') : empty(I.file, t('Chưa có hồ sơ khám'))}</div></div>`;
}
function openRecord(id) {
  const r = S.records.find(x => x.id === id), d = docById(r.doctorId);
  sheet(`<h2>${esc(r.diagnosis)}</h2><p class="sub">${fmtFull(r.date)} · ${d.name}</p>
    <div class="kv mt"><div><small>${t('Huyết áp')}</small><b>${esc(r.vitals.bp)}</b></div><div><small>${t('Mạch (lần/phút)')}</small><b>${esc(r.vitals.hr)}</b></div></div>
    <h3 class="h3">${t('Lời dặn của bác sĩ')}</h3><p class="body">${esc(r.notes || '—')}</p>
    <h3 class="h3">${t('Đơn thuốc')}</h3>${r.rx.length ? r.rx.map(x => `<div class="rx">${I.pill}<span class="grow"><b>${esc(x.name)}</b><small class="block muted">${t('{dose} · {n} ngày', { dose: esc(x.dose), n: x.days })}</small></span></div>`).join('') : `<p class="sub">${t('Không kê thuốc.')}</p>`}
    <button class="btn ghost block mt" data-act="closeSheet">${t('Đóng')}</button>`);
}
function vMeds() {
  const T = today(), taken = S.taken[T] || [];
  const doses = S.meds.flatMap(m => m.times.map(tm => ({ m, t: tm, key: m.id + '@' + tm }))).sort((a, b) => a.t.localeCompare(b.t));
  const n = doses.filter(x => taken.includes(x.key)).length, pct = doses.length ? Math.round(n / doses.length * 100) : 0;
  const left = doses.length - n;
  return header(t('Thuốc của tôi')) + `<div class="pad">
    <div class="card row"><div class="ring" style="--p:${pct}"><span>${n}/${doses.length}</span></div><div class="grow"><div class="t1">${t('Hôm nay, {d}', { d: ddmm(T) })}</div><div class="t2">${n === doses.length ? t('Bác đã uống đủ thuốc hôm nay. Rất tốt!') : t('Còn {n} liều cần uống. ICare sẽ nhắc đúng giờ.', { n: left, s: pl(left) })}</div></div></div>
    <div class="sec-title"><h2>${t('Lịch uống hôm nay')}</h2></div>
    ${doses.map(x => { const on = taken.includes(x.key), late = !on && toMin(x.t) < nowMin(); return `<div class="card dose"><div class="dose-t"><b>${x.t}</b>${late ? `<span class="badge b-amber">${t('Quá giờ')}</span>` : ''}</div><span class="pdot" style="background:${x.m.color}"></span><div class="grow"><div class="t1">${x.m.name}</div><div class="t2">${x.m.dose} · ${x.m.note}</div></div><button class="ckbtn ${on ? 'on' : ''}" data-act="toggleDose" data-arg="${x.key}" aria-pressed="${on}" aria-label="${t(on ? 'Bỏ đánh dấu {med} lúc {time}' : 'Đánh dấu đã uống {med} lúc {time}', { med: x.m.name, time: x.t })}">${I.check}</button></div>`; }).join('')}
    <div class="sec-title"><h2>${t('Thuốc đang dùng')}</h2></div>
    <div class="stack">${S.meds.map(m => `<div class="card row"><span class="ic-sq" style="background:${m.color}1A;color:${m.color}">${I.pill}</span><div class="grow"><div class="t1">${m.name}</div><div class="t2">${m.dose} · ${m.times.length ? m.times.join(', ') : t('Khi cần')} · ${m.note}</div></div></div>`).join('')}</div>
  </div>`;
}
function vNotifs() {
  const unread = S.notifs.some(n => !n.read);
  return header(t('Thông báo'), { back: false, right: unread ? `<button class="link" data-act="readAll">${t('Đọc hết')}</button>` : '' }) + `<div class="pad stack">${S.notifs.length ? S.notifs.map(n => `<button class="card notif ${n.read ? '' : 'unread'}" data-act="readNotif" data-arg="${n.id}"><span class="ic-sq">${I[n.icon] || I.bell}</span><span class="grow"><b class="block">${esc(n.title)}</b><span class="t2 block">${esc(n.body)}</span><small class="muted">${timeAgo(n.t)}</small></span>${n.read ? '' : `<i class="udot" aria-label="${t('Chưa đọc')}"></i>`}</button>`).join('') : empty(I.bell, t('Chưa có thông báo'))}</div>`;
}
function vProfile() {
  const p = patient('p1');
  const mi = (act, arg, icon, label, tint = '') => `<button class="mi" data-act="${act}" data-arg="${arg}"><span class="ic-sq" ${tint}>${I[icon]}</span><span class="grow">${label}</span>${I.chevR}</button>`;
  return header(t('Cá nhân'), { back: false }) + `<div class="pad">
    <div class="card center prof">${pAvatar(p, 'av xl')}<h2>${p.name}</h2><p class="sub">${p.phone.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3')}</p><span class="badge b-blue">${I.shieldOk} ${t('Đã xác thực · Ưu tiên người cao tuổi')}</span></div>
    <div class="kv mt"><div><small>${t('Tuổi')}</small><b>${p.age}</b></div><div><small>${t('Giới tính')}</small><b>${p.gender}</b></div><div><small>${t('Nhóm máu')}</small><b>${p.blood}</b></div><div><small>${t('Dị ứng')}</small><b>${p.allergy}</b></div></div>
    <div class="card menu mt">${mi('go', 'records', 'file', t('Hồ sơ bệnh án'))}${mi('go', 'meds', 'pill', t('Thuốc của tôi'), 'style="background:#EDE9FE;color:#6D28D9"')}${mi('tab', 'appts', 'calendar', t('Lịch hẹn'))}${mi('tab', 'assistant', 'mic', t('Trợ lý giọng nói'), 'style="background:#FFF3E0;color:#C2410C"')}${mi('support', '', 'phone', t('Hỗ trợ & SOS'), 'style="background:#FEE2E2;color:#B91C1C"')}</div>
    <button class="btn ghost block mt" data-act="reset">${I.refresh} ${t('Đặt lại dữ liệu demo')}</button>
  </div>`;
}

/* ---------- voice assistant ---------- */
function vAssistant() {
  chat ||= [{ from: 'bot', text: t('Xin chào bác An! Bác cần đặt lịch khám gì ạ? Bác bấm nút micro rồi nói, ví dụ: “Đặt lịch khám tim mạch sáng mai”.') }];
  return `<div class="va">` + header(t('Trợ lý ICare'), { back: false, right: `<button class="icon-btn" data-act="tts" aria-pressed="${tts}" aria-label="${t(tts ? 'Tắt đọc to câu trả lời' : 'Bật đọc to câu trả lời')}">${tts ? I.volume : I.volumeOff}</button>` }) +
    `<div class="chat" id="chat" aria-live="polite">${chat.map(msgHTML).join('')}</div>
    <div class="va-dock"><div class="chips va-chips">${SUGGEST.map(s => `<button class="chip" data-act="say" data-arg="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    <form class="va-bar" data-form="va"><button type="button" class="mic ${rec ? 'live' : ''}" data-act="listen" aria-label="${rec ? t('Dừng nghe') : t('Bấm để nói')}" aria-pressed="${!!rec}">${I.mic}</button><input id="va-input" autocomplete="off" placeholder="${rec ? t('Đang nghe, bác cứ nói…') : t('Nhập hoặc bấm micro để nói')}" aria-label="${t('Câu hỏi cho trợ lý')}"><button class="send" aria-label="${t('Gửi')}">${I.send}</button></form></div></div>`;
}
function msgHTML(m, i) {
  let card = '';
  if (m.prop?.kind === 'book') {
    const d = docById(m.prop.doctorId);
    card = `<div class="prop"><div class="row">${avatar(d, 'av sm')}<div class="grow"><div class="t1">${d.name}</div><div class="t2">${t('{x} · {day} lúc {time}', { x: specById(d.spec).name, day: relDay(m.prop.date), time: m.prop.time })}</div></div></div>
      ${m.done ? `<span class="badge b-green mt" style="margin-top:10px">${I.check} ${t('Đã đặt {code}', { code: m.done })}</span>` : `<div class="actions"><button class="btn primary sm" data-act="vaConfirm" data-arg="${i}">${t('Xác nhận')}</button><button class="btn ghost sm" data-act="vaPick" data-arg="${i}">${t('Chọn giờ khác')}</button></div>`}</div>`;
  }
  if (m.prop?.kind === 'cancel') {
    card = m.done ? `<div class="prop"><span class="badge b-gray">${m.done}</span></div>` : `<div class="prop"><div class="actions"><button class="btn danger sm" data-act="vaCancel" data-arg="${i}">${t('Hủy lịch')}</button><button class="btn ghost sm" data-act="vaKeep" data-arg="${i}">${t('Giữ lịch')}</button></div></div>`;
  }
  return `<div class="msg ${m.from}">${esc(m.text)}${card}</div>`;
}
function say(text, prop) { chat.push({ from: 'bot', text, prop }); speak(text, tts); render(); }
function handleUtter(text) {
  chat.push({ from: 'user', text });
  const p = parseUtter(text);
  const intent = p.intent || (va.pending && (p.spec || p.date || p.time || p.part) ? 'book' : null);
  if (intent === 'book') {
    const ctx = { ...(va.pending || {}) };
    for (const k of ['spec', 'date', 'time', 'part']) if (p[k]) ctx[k] = p[k];
    ctx.text = [va.pending?.text, text].filter(Boolean).join('. ');
    if (!ctx.spec) { va.pending = ctx; return say(t('Dạ, bác muốn khám chuyên khoa nào ạ? Ví dụ: tim mạch, nội tổng quát, răng hàm mặt, mắt. Bác cũng có thể nói triệu chứng.')); }
    va.pending = null;
    const [prop] = findSlots(ctx);
    if (!prop) return say(t('Rất tiếc, khoa {spec} đã kín lịch 7 ngày tới. Bác thử chuyên khoa khác hoặc gọi tổng đài nhé.', { spec: specById(ctx.spec).name }));
    const d = docById(prop.doctorId);
    let lead = '';
    if (ctx.date && prop.date !== ctx.date) lead = t('{reqDay} đã kín lịch.', { reqDay: cap(onDay(ctx.date)), date: relDay(ctx.date) }) + ' ';
    else if (ctx.time && !prop.exact) lead = t('Lúc {time} đã có người đặt.', { time: ctx.time }) + ' ';
    const found = t('Tôi tìm được lịch khám {spec} với {doc}, {day} lúc {time}. Bác bấm “Xác nhận” để đặt nhé.', { spec: specById(ctx.spec).name, doc: d.name, day: onDay(prop.date), time: prop.time });
    return say(lead + found, { kind: 'book', ...prop, spec: ctx.spec, symptoms: t('Đặt qua trợ lý: “{text}”', { text: ctx.text }) });
  }
  va.pending = null;
  if (intent === 'cancel') {
    const a = upcomingOf('p1').find(x => x.status === 'booked');
    if (!a) return say(t('Bác chưa có lịch hẹn nào có thể hủy.'));
    return say(t('Bác muốn hủy lịch với {doc}, {day} lúc {time} phải không ạ?', { doc: docById(a.doctorId).name, day: onDay(a.date), time: a.time }), { kind: 'cancel', id: a.id });
  }
  if (intent === 'list') {
    const up = upcomingOf('p1');
    if (!up.length) return say(t('Bác chưa có lịch hẹn sắp tới. Bác có muốn đặt lịch không ạ?'));
    const d = docById(up[0].doctorId);
    return say(t('Bác có {n} lịch hẹn sắp tới. Gần nhất là {day} lúc {time} với {doc}, {room}.', { n: up.length, s: pl(up.length), day: onDay(up[0].date), time: up[0].time, doc: d.name, room: d.room }));
  }
  say(t('Xin lỗi, tôi chưa nghe rõ. Bác thử nói: “Đặt lịch khám tim mạch sáng mai” nhé.'));
}
function listen() {
  if (!SR) return toast(t('Trình duyệt chưa hỗ trợ nhận giọng nói'), t('Bác hãy gõ câu hỏi hoặc chọn câu gợi ý (Chrome hỗ trợ micro).'), 'mic');
  if (rec) { rec.stop(); return; }
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  let heard = '';
  rec = new SR(); rec.lang = SPEECH_LANG; rec.interimResults = true;
  rec.onresult = e => { heard = Array.from(e.results).map(r => r[0].transcript).join(' '); const inp = $('#va-input'); if (inp) inp.value = heard; };
  rec.onerror = e => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') toast(t('Chưa có quyền dùng micro'), t('Hãy cho phép micro trong trình duyệt, hoặc gõ câu hỏi.'), 'mic');
    else if (e.error === 'no-speech') toast(t('Không nghe thấy giọng nói'), t('Bác thử nói lại gần micro hơn nhé.'), 'mic');
  };
  rec.onend = () => { rec = null; render(); if (heard.trim()) handleUtter(heard.trim()); };
  rec.start(); render();
}

/* ================= DOCTOR ================= */
function vQueue() {
  const d = docById(DOC_ME), T = today(), f = flags(DOC_ME);
  const mine = S.appts.filter(a => a.doctorId === DOC_ME && a.date === T && live(a));
  const inExam = mine.filter(a => a.status === 'in_exam');
  const waiting = waitingQueue(DOC_ME);
  const notYet = mine.filter(a => a.status === 'booked').sort(byWhen);
  const done = mine.filter(a => a.status === 'completed').sort(byWhen);
  const sec = (title, list, extra = '') => list.length ? `<div class="sec-title"><h2>${title}</h2><span class="badge b-gray">${list.length}</span></div>${extra}${list.map(qrow).join('')}` : '';
  return `<section class="doc-hero"><div class="hero-top"><p class="o8">${t('Ca trực hôm nay')}</p><button class="status-pill ${f.available ? 'on' : ''}" data-act="toggleAvail" role="switch" aria-checked="${f.available}">${f.available ? t('Nhận lịch') : t('Tạm nghỉ')}</button></div><div class="row">${avatar(d, 'av hero-av')}<div class="grow" style="min-width:0"><h1 class="hero-name ell">${d.name}</h1><p class="o8 ell">${specById(d.spec).name} · ${d.room}</p></div></div>
    <div class="stats"><div class="stat"><b>${mine.length}</b><span>${t('Lịch hôm nay')}</span></div><div class="stat"><b>${waiting.length}</b><span>${t('Đang chờ')}</span></div><div class="stat"><b>${done.length}</b><span>${t('Đã khám')}</span></div></div></section>
  <div class="pad">
    ${inExam.map(a => `<div class="card exam-now"><div class="row"><span class="badge b-violet">${t('Đang khám')}</span><span class="grow t1">${patient(a.patientId).name}</span><span class="t2">${queueLabel(a)}</span></div><button class="btn primary block sm mt" data-act="openExam" data-arg="${a.id}">${t('Tiếp tục ca khám')} ${I.arrowR}</button></div>`).join('')}
    <button class="btn primary block" data-act="callNext" ${waiting.length && !inExam.length ? '' : 'disabled'}>${I.volume} ${t('Gọi bệnh nhân tiếp theo')}</button>
    <p class="hint">${inExam.length ? t('Hoàn tất ca đang khám trước khi gọi người tiếp theo.') : waiting.length ? t('Ưu tiên người từ 65 tuổi, sau đó theo giờ check-in.') : t('Chưa có bệnh nhân check-in. Bệnh nhân check-in bằng QR sẽ xuất hiện ở đây ngay lập tức.')}</p>
    ${sec(t('Hàng đợi · đã check-in'), waiting)}
    ${sec(t('Chưa check-in'), notYet)}
    ${sec(t('Đã hoàn tất'), done)}
  </div>`;
}
function qrow(a) {
  const p = patient(a.patientId);
  const tags = (isPriority(a) ? `<span class="badge b-amber">${t('Ưu tiên')}</span>` : '') + (a.patientId === 'p1' ? `<span class="badge b-violet">${t('Bệnh nhân demo')}</span>` : '') + (a.late ? `<span class="badge b-red">${t('Trễ hẹn')}</span>` : '');
  return `<button class="card qrow" data-act="openExam" data-arg="${a.id}"><span class="qtime">${a.time}${a.queueNo ? `<small>${queueLabel(a)}</small>` : ''}</span><span class="grow"><span class="qhead"><span class="t1 ell">${p.name}</span>${badge(a.status)}</span><span class="t2 block ell">${ageText(p.age)} · ${esc(a.symptoms || t('Không ghi triệu chứng'))}</span>${tags ? `<span class="qtags">${tags}</span>` : ''}</span></button>`;
}
function vExam(p) {
  const a = findAppt(p.id), pt = patient(a.patientId);
  const dr = drafts[a.id] ||= { diagnosis: '', notes: '', bp: '', hr: '', rx: [], med: MED_CATALOG[0], dose: DOSES[0].l };
  const hist = S.records.filter(r => r.patientId === a.patientId && r.id !== a.recordId).sort((x, y) => y.date.localeCompare(x.date));
  let body;
  if (a.status === 'completed') {
    const r = S.records.find(x => x.id === a.recordId);
    body = `<div class="alert ok">${I.check}<span>${t('Ca khám đã hoàn tất và lưu vào hồ sơ bệnh án.')}</span></div>${r ? `<button class="card rec mt" data-act="openRecord" data-arg="${r.id}"><span class="grow"><span class="t1 block">${esc(r.diagnosis)}</span><span class="t2 block">${medCount(r.rx.length)} · ${esc(r.notes || '')}</span></span>${I.chevR}</button>` : ''}`;
  } else if (a.status === 'in_exam') {
    body = `<div class="grid2"><label class="field"><span>${t('Huyết áp')}</span><input class="input" data-in="ex" data-k="bp" value="${esc(dr.bp)}" placeholder="120/80"></label><label class="field"><span>${t('Mạch (lần/phút)')}</span><input class="input" inputmode="numeric" data-in="ex" data-k="hr" value="${esc(dr.hr)}" placeholder="75"></label></div>
      <label class="field"><span>${t('Chẩn đoán *')}</span><input class="input" id="ex-dx" data-in="ex" data-k="diagnosis" value="${esc(dr.diagnosis)}" placeholder="${t('Ví dụ: Tăng huyết áp độ 1')}"></label>
      <div class="chips wrap" style="margin:-4px 0 14px">${DX_SUGGEST.map(x => `<button class="chip" data-act="setDx" data-arg="${x}">${x}</button>`).join('')}</div>
      <label class="field"><span>${t('Lời dặn')}</span><textarea class="input" data-in="ex" data-k="notes" rows="3" placeholder="${t('Chế độ ăn, tái khám…')}">${esc(dr.notes)}</textarea></label>
      <div class="card" style="background:#FAFBFF"><div class="t1">${t('Kê đơn thuốc')}</div>
        ${dr.rx.length ? dr.rx.map((x, i) => `<div class="rx">${I.pill}<span class="grow"><b>${x.med}</b><small class="block muted">${x.dose}</small></span><button class="icon-btn" data-act="rmRx" data-arg="${i}" aria-label="${t('Bỏ {med}', { med: x.med })}">${I.x}</button></div>`).join('') : `<p class="t2">${t('Chưa có thuốc nào.')}</p>`}
        ${pt.allergy ? `<p class="t2" style="color:#92400E">${t('Lưu ý dị ứng: {allergy}', { allergy: pt.allergy })}</p>` : ''}
        <div class="rx-add"><select class="input" data-ch="exMed" aria-label="${t('Thuốc')}">${MED_CATALOG.map(m => `<option ${dr.med === m ? 'selected' : ''}>${m}</option>`).join('')}</select><select class="input" data-ch="exDose" aria-label="${t('Liều dùng')}">${DOSES.map(x => `<option ${dr.dose === x.l ? 'selected' : ''}>${x.l}</option>`).join('')}</select><button class="btn soft sm" data-act="addRx">${I.plus}</button></div></div>
      <div id="ex-err" class="mt"></div>
      <button class="btn primary block mt" data-act="finishExam" data-arg="${a.id}">${I.check} ${t('Hoàn tất ca khám')}</button>`;
  } else {
    body = `<button class="btn primary block" data-act="startExam" data-arg="${a.id}">${I.steth} ${t('Bắt đầu khám')}</button>${a.status === 'booked' ? `<p class="hint">${t('Bệnh nhân chưa check-in. Bác sĩ vẫn có thể bắt đầu nếu bệnh nhân đã có mặt.')}</p>` : ''}`;
  }
  return header(t('Ca khám')) + `<div class="pad">
    <div class="card"><div class="row">${pAvatar(pt)}<div class="grow"><div class="t1">${pt.name}</div><div class="t2">${pt.gender || ''} · ${ageText(pt.age)} · ${a.code} · ${a.time}</div></div>${badge(a.status)}</div>
      ${pt.allergy ? `<div class="alert warn mt">${I.alert}<span>${t('Dị ứng: <b>{allergy}</b>', { allergy: pt.allergy })}</span></div>` : ''}
      <p class="note">${t('Triệu chứng: {sym}', { sym: esc(a.symptoms || '—') })}</p></div>
    <div class="sec-title"><h2>${t('Tiền sử khám')}</h2></div>
    ${hist.length ? `<div class="stack">${hist.map(r => `<button class="card rec" data-act="openRecord" data-arg="${r.id}"><span class="grow"><span class="t1 block">${esc(r.diagnosis)}</span><span class="t2 block">${fmtDay(r.date)} · ${docById(r.doctorId).name}</span></span>${I.chevR}</button>`).join('')}</div>` : `<p class="sub">${t('Chưa có lần khám trước.')}</p>`}
    <div class="sec-title"><h2>${a.status === 'completed' ? t('Kết quả') : t('Khám và kê đơn')}</h2></div>
    ${body}</div>`;
}
function vSchedule() {
  schedDay ||= today();
  const days = Array.from({ length: 7 }, (_, i) => dkey(addDays(i)));
  const rows = daySlots().map(tm => {
    const a = S.appts.find(x => x.doctorId === DOC_ME && x.date === schedDay && x.time === tm && live(x));
    if (a) return `<button class="sched" data-act="openExam" data-arg="${a.id}"><b>${tm}</b><span class="grow ell">${patient(a.patientId).name}</span>${badge(a.status)}</button>`;
    if (otherTaken(DOC_ME, schedDay, tm)) return `<div class="sched other"><b>${tm}</b><span class="grow">${t('Đã có lịch (đặt qua app)')}</span></div>`;
    return `<div class="sched free"><b>${tm}</b><span class="grow">${t('Trống')}</span></div>`;
  }).join('');
  return header(t('Lịch làm việc'), { back: false }) + `<div class="pad">
    <div class="dates">${days.map(k => { const x = fromKey(k), n = dayLoad(DOC_ME, k); return `<button class="date ${k === schedDay ? 'on' : ''}" data-act="schedDay" data-arg="${k}" aria-pressed="${k === schedDay}"><small>${k === today() ? t('Nay') : WD[x.getDay()]}</small><b>${x.getDate()}</b><em>${t('{n} lịch', { n, s: pl(n) })}</em></button>`; }).join('')}</div>
    <div class="sec-title"><h2>${fmtFull(schedDay)}</h2><span class="badge b-blue">${t('{n}/{total} ca', { n: dayLoad(DOC_ME, schedDay), total: daySlots().length })}</span></div>
    ${rows}</div>`;
}
function vDocProfile() {
  const d = docById(DOC_ME), f = flags(DOC_ME);
  return header(t('Hồ sơ bác sĩ'), { back: false }) + `<div class="pad">
    <div class="card center prof">${avatar(d, 'av xl')}<h2>${d.name}</h2><p class="sub">${t('{spec} · {n} năm kinh nghiệm', { spec: specById(d.spec).name, n: d.exp })}</p><span class="badge b-amber">${I.star} ${t('{r} · {n} đánh giá', { r: d.rating, n: d.reviews })}</span></div>
    <div class="card mt row"><div class="grow"><div class="t1">${t('Nhận lịch hẹn mới')}</div><div class="t2">${f.available ? t('Bệnh nhân đang đặt được lịch với bạn') : t('Bệnh nhân sẽ thấy bạn đang “Tạm nghỉ”')}</div></div><button class="switch" role="switch" aria-checked="${f.available}" data-act="toggleAvail" aria-label="${t('Nhận lịch hẹn mới')}"></button></div>
    <div class="kv mt"><div><small>${t('Cơ sở')}</small><b>${d.hospital}</b></div><div><small>${t('Phòng khám')}</small><b>${d.room}</b></div><div><small>${t('Phí khám')}</small><b>${money(d.fee)}</b></div><div><small>${t('Mã bác sĩ')}</small><b>${d.id.toUpperCase()}-${d.exp}${d.reviews}</b></div></div>
    <div class="card mt"><div class="t1">${t('Giới thiệu')}</div><p class="body" style="margin-top:6px">${d.about}</p></div></div>`;
}

/* ================= ADMIN ================= */
function vOverview() {
  const T = today(), act = DOCTORS.filter(d => flags(d.id).active);
  const days = Array.from({ length: 7 }, (_, i) => dkey(addDays(i)));
  const load = days.map(k => act.reduce((s, d) => s + dayLoad(d.id, k), 0)), max = Math.max(...load, 1);
  const bySpec = SPECS.map(sp => ({ sp, n: days.reduce((s, k) => s + act.filter(d => d.spec === sp.id).reduce((x, d) => x + dayLoad(d.id, k), 0), 0) })).sort((a, b) => b.n - a.n);
  const maxS = Math.max(...bySpec.map(x => x.n), 1);
  const canc = S.appts.filter(a => a.status === 'cancelled').length;
  const checked = S.appts.filter(a => a.date === T && ['checked_in', 'in_exam', 'completed'].includes(a.status)).length;
  const kpi = (icon, bg, fg, v, l) => `<div class="card kpi"><span class="ic-sq" style="background:${bg};color:${fg}">${I[icon]}</span><b>${v}</b><span>${l}</span></div>`;
  return header(t('Tổng quan'), { back: false }) + `<div class="pad">
    <p class="sub">${t('{date} · cập nhật theo thời gian thực', { date: fmtFull(T) })}</p>
    <div class="kpis mt">${kpi('calendar', '#E0EDFF', '#1D4ED8', load[0], t('Lịch hẹn hôm nay'))}${kpi('qr', '#DCFCE7', '#15803D', checked, t('Đã check-in'))}${kpi('steth', '#F3E8FF', '#7C3AED', `${act.length}/${DOCTORS.length}`, t('Bác sĩ hoạt động'))}${kpi('x', '#FEE2E2', '#B91C1C', Math.round(canc / S.appts.length * 100) + '%', t('Tỉ lệ hủy lịch'))}</div>
    <div class="card mt"><div class="t1">${t('Lịch hẹn 7 ngày tới')}</div><div class="bars" role="img" aria-label="${days.map((k, i) => fmtDay(k) + ': ' + t('{n} lịch', { n: load[i], s: pl(load[i]) })).join(', ')}">${days.map((k, i) => `<div class="bcol"><em>${load[i]}</em><span class="btrack"><i style="height:${load[i] / max * 100}%"></i></span><small>${i === 0 ? t('Nay') : WD[fromKey(k).getDay()]}</small></div>`).join('')}</div></div>
    <div class="card mt"><div class="t1 mb">${t('Theo chuyên khoa (7 ngày)')}</div><div class="hbars">${bySpec.map(({ sp, n }) => `<div class="r"><span>${sp.name}</span><span class="track"><span class="fill" style="width:${n / maxS * 100}%;background:${sp.color}"></span></span><b>${n}</b></div>`).join('')}</div></div>
    <div class="sec-title"><h2>${t('Nhật ký hệ thống')}</h2><span class="badge b-gray">${I.shield} Audit log</span></div>
    <div class="card" style="padding:6px 16px">${S.audit.slice(0, 8).map(x => `<div class="arow"><span class="adot"></span><div class="grow"><div class="t2 ink" style="margin:0"><b>${esc(x.actor)}</b> · ${esc(x.text)}</div><small class="muted">${timeAgo(x.t)}</small></div></div>`).join('')}</div>
  </div>`;
}
function vUsers() {
  const list = S.users.filter(u => userFilter === 'all' || u.role === userFilter);
  const opts = u => Object.entries(ROLE_NAMES).map(([k, v]) => `<option value="${k}" ${u.role === k ? 'selected' : ''}>${v}</option>`).join('');
  return header(t('Người dùng'), { back: false }) + `<div class="pad">
    <div class="chips" style="margin:0 -16px;padding:0 16px 4px">${[['all', t('Tất cả')], ...Object.entries(ROLE_NAMES)].map(([k, v]) => `<button class="chip ${userFilter === k ? 'on' : ''}" data-act="userFilter" data-arg="${k}">${v} · ${k === 'all' ? S.users.length : S.users.filter(u => u.role === k).length}</button>`).join('')}</div>
    <div class="stack mt">${list.map(u => `<div class="card urow ${u.active ? '' : 'off'}"><div class="row"><span class="av sm">${initials(u.name)}</span><div class="grow"><div class="t1 ell">${esc(u.name)}</div><div class="t2">${u.id.toUpperCase()} · ${u.active ? t('Đang hoạt động') : t('Đã khóa')}</div></div><button class="switch" role="switch" aria-checked="${u.active}" aria-label="${t('Kích hoạt tài khoản {name}', { name: esc(u.name) })}" data-act="toggleUser" data-arg="${u.id}"></button></div>
      <label class="role-row"><span>${t('Vai trò')}</span><select class="input" data-ch="role" data-id="${u.id}">${opts(u)}</select></label></div>`).join('')}</div>
    <div class="sec-title"><h2>${t('Ma trận quyền (RBAC)')}</h2></div>
    <div class="card"><table class="perm"><thead><tr><th>${t('Quyền')}</th><th>${t('BN')}</th><th>${t('BS')}</th><th>Admin</th><th>Kiosk</th></tr></thead><tbody>${PERMS.map(([n, ...v]) => `<tr><td>${n}</td>${v.map(x => `<td class="${x ? 'y' : 'n'}">${x ? '✓' : '–'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  </div>`;
}
function vDocsAdmin() {
  const T = today();
  return header(t('Quản lý bác sĩ'), { back: false }) + `<div class="pad stack">${DOCTORS.map(d => { const f = flags(d.id), n = dayLoad(d.id, T); return `<div class="card row ${f.active ? '' : 'urow off'}">${avatar(d)}<div class="grow"><div class="t1">${d.name}</div><div class="t2">${t('{spec} · {n} lịch hôm nay', { spec: specById(d.spec).name, n, s: pl(n) })}${f.available ? '' : ' · ' + t('Tạm nghỉ')}</div></div><button class="switch" role="switch" aria-checked="${f.active}" data-act="toggleUser" data-arg="${d.id}" aria-label="${t('Cho phép {name} nhận lịch', { name: d.name })}"></button></div>`; }).join('')}
    <p class="hint">${t('Tắt một bác sĩ sẽ ẩn bác sĩ đó khỏi màn hình đặt lịch của bệnh nhân và kiosk ngay lập tức.')}</p></div>`;
}
function vSettings() {
  const rows = [[t('Ca sáng'), '08:00 – 11:30'], [t('Ca chiều'), '13:30 – 17:00'], [t('Mở check-in QR'), t('trước {n} phút', { n: EARLY_CHECKIN_MIN })], [t('Khoảng cách giữa 2 lịch của 1 bệnh nhân'), t('{n} phút', { n: MIN_GAP_MIN })], [t('Nhắc lịch trước giờ khám'), t('1 giờ')], [t('Kiosk tự về màn hình chính'), t('sau 60 giây')]];
  return header(t('Cấu hình'), { back: false }) + `<div class="pad">
    <div class="card"><div class="t1">${t('Thời lượng mỗi ca khám')}</div><p class="t2">${t('Áp dụng ngay cho app bệnh nhân và kiosk đặt lịch.')}</p><div class="seg mt">${[15, 30].map(v => `<button class="${S.settings.interval === v ? 'on' : ''}" data-act="interval" data-arg="${v}" aria-pressed="${S.settings.interval === v}">${t('{n} phút', { n: v })}</button>`).join('')}</div></div>
    <div class="card mt" style="padding:4px 16px">${rows.map(([k, v]) => `<div class="lrow"><span>${k}</span><b>${v}</b></div>`).join('')}</div>
    <button class="btn ghost block mt" data-act="reset">${I.refresh} ${t('Đặt lại dữ liệu demo')}</button></div>`;
}

/* ================= shell ================= */
const VIEWS = {
  home: vHome, appts: vAppts, assistant: vAssistant, notifs: vNotifs, profile: vProfile, records: vRecords, meds: vMeds,
  doctors: vDoctors, 'book-doc': vDoctors, 'book-spec': vBookSpec, 'book-time': vBookTime, 'book-confirm': vBookConfirm, booked: vBooked,
  queue: vQueue, schedule: vSchedule, docprofile: vDocProfile, exam: vExam,
  overview: vOverview, users: vUsers, docadmin: vDocsAdmin, settings: vSettings,
};
const TABS = {
  patient: [['home', 'Trang chủ', 'home'], ['appts', 'Lịch hẹn', 'calendar'], ['assistant', 'Trợ lý', 'mic', true], ['notifs', 'Thông báo', 'bell'], ['profile', 'Cá nhân', 'user']],
  doctor: [['queue', 'Hàng đợi', 'users'], ['schedule', 'Lịch làm việc', 'calendar'], ['docprofile', 'Cá nhân', 'user']],
  admin: [['overview', 'Tổng quan', 'chart'], ['users', 'Người dùng', 'users'], ['docadmin', 'Bác sĩ', 'steth'], ['settings', 'Cấu hình', 'sliders']],
};
function tabbarHTML() {
  const root = nav[role][0].s, unread = S.notifs.filter(n => !n.read).length;
  return TABS[role].map(([s, l, ic, fab]) => fab
    ? `<div class="fab-wrap"><button class="fab" data-act="tab" data-arg="${s}" aria-label="${t('Trợ lý giọng nói')}">${I[ic]}</button></div>`
    : `<button class="tab ${root === s ? 'on' : ''}" data-act="tab" data-arg="${s}" ${root === s ? 'aria-current="page"' : ''}>${I[ic]}<span>${tc('tab', l)}</span>${s === 'notifs' && unread ? `<span class="dot">${unread}</span>` : ''}</button>`).join('');
}
function tasksHTML() {
  let n = 0;
  const row = task => {
    n++;
    const done = S.done[task.id], note = typeof task.note === 'function' ? task.note() : task.note;
    const body = `<span class="no" aria-hidden="true">${done ? I.check : String(n).padStart(2, '0')}</span><span class="grow"><b>${task.label}</b><small>${note}</small></span>${task.href ? '<span class="ext" aria-hidden="true">↗</span>' : I.chevR}`;
    const label = task.label + (done ? t(' (đã thử)') : '');
    return `<li>${task.href
      ? `<a class="task ${done ? 'done' : ''}" href="${task.href}" target="_blank" rel="noopener" aria-label="${t('{label}, mở tab mới', { label })}">${body}</a>`
      : `<button class="task ${done ? 'done' : ''}" data-act="task" data-arg="${task.id}" aria-label="${label}">${body}</button>`}</li>`;
  };
  return `<div class="tasks"><div class="tasks-hd"><h2>${t('Kịch bản demo')}</h2><span>${t('{n}/{total} đã thử', { n: doneCount(), total: TASKS.length })}</span></div>
    ${TASK_GROUPS.map(([g, l]) => `<h3>${l}</h3><ol>${TASKS.filter(x => x.role === g).map(row).join('')}</ol>`).join('')}</div>`;
}
const roleButtons = (cls = '') => ROLES.map(([k, l, ic]) => `<button class="${role === k ? 'on' : ''}" data-act="role" data-arg="${k}" aria-pressed="${role === k}">${cls ? '' : I[ic]}${l}</button>`).join('');
function panelHTML() {
  return `<div class="panel-top"><a class="back-link" href="/projects/smart-medical-booking-app/">${I.chevL} ${t('Case study ICare')}</a>${langSwitch()}</div>
    <div class="brand"><img src="img/logo.webp" alt=""><div><h1>ICare</h1><p>${t('Prototype tương tác · Flutter & Firebase')}</p></div></div>
    <p class="lead">${t('Chọn vai trò hoặc một kịch bản bên dưới. Dữ liệu là dữ liệu mẫu, chỉ lưu trên trình duyệt này.')}</p>
    <div class="roles" role="group" aria-label="${t('Xem app dưới vai trò')}">${roleButtons()}</div>
    <p class="role-desc">${ROLE_DESC[role]}</p>
    ${tasksHTML()}
    <div class="panel-foot"><button class="link-btn" data-act="reset">${I.refresh} ${t('Đặt lại dữ liệu')}</button><a class="link-btn" href="https://github.com/nhiney/smart-clinic-booking-app" target="_blank" rel="noopener noreferrer">${t('Mã nguồn ↗')}</a></div>`;
}
const mobileBarHTML = () => `<img src="img/logo.webp" alt="ICare" class="mb-logo"><div class="mb-roles" role="group" aria-label="${t('Vai trò')}">${roleButtons('mb')}</div>${langSwitch('dark')}<button class="mb-btn" data-act="guide" aria-label="${t('Hướng dẫn, {n}/{total} luồng đã thử', { n: doneCount(), total: TASKS.length })}">${I.help}${doneCount()}/${TASKS.length}</button>`;

function render(resetScroll) {
  const scr = $('#screen'), c = cur(), key = role + JSON.stringify(c);
  const top = !resetScroll && scr.dataset.key === key ? scr.scrollTop : 0;
  scr.innerHTML = (VIEWS[c.s] || vHome)(c);
  scr.dataset.key = key;
  scr.scrollTop = c.s === 'assistant' ? scr.scrollHeight : top;
  const tb = $('#tabbar');
  tb.innerHTML = tabbarHTML();
  tb.classList.toggle('hide', HIDE_TABBAR.has(c.s));
  $('#panel').innerHTML = panelHTML();
  $('#mobile-bar').innerHTML = mobileBarHTML();
  if (c.s === 'assistant' && !rec && !isMobile()) $('#va-input')?.focus({ preventScroll: true });
}

/* ---------- sheet ---------- */
let sheetOpener = null;
function sheet(html) {
  const o = $('#overlay');
  if (!o.classList.contains('open')) sheetOpener = document.activeElement;
  o.innerHTML = `<div class="scrim" data-act="closeSheet"></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  o.classList.add('open');
  o.querySelector('.sheet button, .sheet a')?.focus();
}
function closeSheet() {
  const o = $('#overlay');
  if (!o.classList.contains('open')) return;
  o.classList.remove('open'); o.innerHTML = '';
  sheetOpener?.focus?.(); sheetOpener = null;
}

/* ---------- actions ---------- */
const A = {
  back, tab, go: s => go(s), closeSheet,
  role: r => switchTo(r),
  browse: () => { bk = {}; q = ''; docSpec = ''; go('doctors'); },
  startBooking: () => startBooking(),
  quickDoc: id => startBooking({ doctorId: id, spec: docById(id).spec }),
  rebook: id => startBooking({ doctorId: id, spec: docById(id).spec }),
  pickSpec: id => { bk.spec = id; docSpec = id; q = ''; go('book-doc'); },
  chipSpec: id => { docSpec = id; if (cur().s === 'book-doc') bk.spec = id; $('#doc-list').innerHTML = doctorList(); document.querySelectorAll('[data-act=chipSpec]').forEach(b => b.classList.toggle('on', b.dataset.arg === id)); },
  pickDoc: id => { bk.doctorId = id; bk.spec = docById(id).spec; bk.date = null; bk.time = null; slotMsg = ''; go('book-time'); },
  pickDate: k => { bk.date = k; bk.time = null; slotMsg = ''; render(); },
  pickTime: (tm, el) => {
    const st = el.dataset.st;
    if (st === 'free') { bk.time = tm; slotMsg = ''; return render(); }
    if (st === 'conflict' || st === 'mine') {
      const c = conflictAppt('p1', bk.date, tm, bk.rescheduleId), d = docById(c.doctorId);
      slotMsg = `<div class="alert warn" role="alert">${I.alert}<span>${t('<b>Trùng lịch.</b> Bác đã có lịch với {doc} lúc {time} {day}. Hai lịch khám phải cách nhau ít nhất {gap} phút.', { doc: d.name, time: c.time, day: onDay(c.date), gap: MIN_GAP_MIN })}</span></div>`;
      bk.time = null;
      if (st === 'conflict') markDone('conflict');
      return render();
    }
    toast(t('Khung giờ đã có người đặt'), t('Vui lòng chọn giờ khác còn trống.'), 'clock');
  },
  toConfirm: () => go('book-confirm'),
  addSym: x => { const parts = (bk.symptoms || '').split(/,\s*/).filter(Boolean); const i = parts.indexOf(x); i < 0 ? parts.push(x) : parts.splice(i, 1); bk.symptoms = parts.join(', '); render(); },
  confirmBook: () => {
    const r = book({ ...bk, via: 'app' });
    if (r.error) { slotMsg = `<div class="alert warn" role="alert">${I.alert}<span>${r.error}</span></div>`; bk.time = null; nav.patient.pop(); return render(true); }
    const re = !!bk.rescheduleId;
    if (!re) markDone('book');
    bk = {};
    nav.patient = [{ s: re ? 'appts' : 'home' }, { s: 'booked', id: r.appt.id, re }];
    render(true);
  },
  apptTab: k => { apptTab = k; render(true); },
  openQR, openRecord,
  checkin: id => {
    const r = checkIn(findAppt(id), { actor: t('Máy check-in QR (mô phỏng từ app)') });
    if (r.ok) { markDone('checkin'); render(); openQR(id); return; }
    sheetMsg = `<div class="alert warn mb" role="alert">${I.alert}<span>${CHECKIN_ERR[r.err](r.appt)}</span></div>`;
    openQR(id);
  },
  askCancel: id => {
    const a = findAppt(id), d = docById(a.doctorId);
    sheet(`<h2>${t('Hủy lịch hẹn?')}</h2><p class="sub">${t('{doc} · {day} lúc {time}. Khung giờ sẽ được mở lại cho người khác.', { doc: d.name, day: relDay(a.date), time: a.time })}</p><div class="actions"><button class="btn ghost" data-act="closeSheet">${t('Giữ lịch')}</button><button class="btn sos" data-act="doCancel" data-arg="${id}">${t('Hủy lịch')}</button></div>`);
  },
  doCancel: id => { cancelAppt(findAppt(id)); closeSheet(); render(); },
  reschedule: id => { const a = findAppt(id); bk = { spec: docById(a.doctorId).spec, doctorId: a.doctorId, date: a.date, time: null, rescheduleId: id }; slotMsg = ''; nav.patient = [{ s: 'appts' }, { s: 'book-time' }]; render(true); },
  toggleDose: key => { const T = today(), l = S.taken[T] ||= []; const i = l.indexOf(key); i < 0 ? l.push(key) : l.splice(i, 1); save(); if (i < 0) markDone('med'); render(); },
  readAll: () => { S.notifs.forEach(n => { n.read = true; }); save(); render(); },
  readNotif: id => { const n = S.notifs.find(x => x.id === id); n.read = true; save(); render(); },
  support: () => sheet(`<h2>${t('Hỗ trợ')}</h2><p class="sub">${t('Tổng đài chăm sóc bệnh nhân hoạt động 24/7.')}</p><div class="stack mt"><button class="btn soft block" data-act="fakeCall">${I.phone} ${t('Gọi tổng đài 1900 0000')}</button><button class="btn sos block" data-act="sos">${I.sos} ${t('Gọi cấp cứu khẩn cấp (SOS)')}</button></div><p class="hint">${t('Bản demo không thực hiện cuộc gọi thật.')}</p><button class="btn ghost block mt" data-act="closeSheet">${t('Đóng')}</button>`),
  sos: () => { closeSheet(); audit(patient('p1').name, t('Kích hoạt SOS')); save(); toast(t('Đã gửi tín hiệu SOS (mô phỏng)'), t('Vị trí và hồ sơ y tế đã chia sẻ với bệnh viện gần nhất.'), 'sos', 'bad'); },
  fakeCall: () => { closeSheet(); toast(t('Đang kết nối tổng đài… (mô phỏng)'), t('Thời gian chờ dự kiến dưới 1 phút.'), 'phone'); },
  say: s => handleUtter(s),
  listen,
  tts: () => { tts = !tts; if (!tts && 'speechSynthesis' in window) speechSynthesis.cancel(); render(); },
  vaConfirm: i => {
    const m = chat[+i], r = book({ doctorId: m.prop.doctorId, date: m.prop.date, time: m.prop.time, symptoms: m.prop.symptoms, via: 'voice' });
    if (r.error) return say(r.error + ' ' + t('Bác thử nói lại giờ khác nhé.'));
    m.done = r.appt.code; markDone('book'); markDone('voice');
    say(t('Đã đặt xong! Mã lịch hẹn {code}, {day} lúc {time} với {doc}. Tôi sẽ nhắc bác trước 1 tiếng.', { code: r.appt.code, day: onDay(r.appt.date), time: r.appt.time, doc: docById(r.appt.doctorId).name }));
  },
  vaPick: i => { const m = chat[+i]; startBooking({ spec: m.prop.spec, doctorId: m.prop.doctorId, date: m.prop.date }); },
  vaCancel: i => { const m = chat[+i], a = findAppt(m.prop.id); cancelAppt(a); m.done = t('Đã hủy'); say(t('Tôi đã hủy lịch hẹn. Khung giờ đó đã được mở lại cho người khác.')); },
  vaKeep: i => { chat[+i].done = tc('done', 'Giữ lịch'); say(t('Dạ, tôi giữ nguyên lịch hẹn cho bác.')); },
  // doctor
  toggleAvail: () => { const f = flags(DOC_ME); f.available = !f.available; audit(docById(DOC_ME).name, f.available ? t('Mở nhận lịch mới') : t('Tạm nghỉ nhận lịch')); save(); toast(f.available ? t('Đã mở nhận lịch') : t('Đã chuyển sang tạm nghỉ'), f.available ? t('Bệnh nhân đặt được lịch với bạn.') : t('Bệnh nhân không thể đặt lịch mới với bạn.'), 'calendar'); render(); },
  callNext: () => {
    const a = waitingQueue(DOC_ME)[0]; if (!a) return;
    a.status = 'in_exam';
    const room = docById(DOC_ME).room, name = patient(a.patientId).name;
    audit(docById(DOC_ME).name, t('Gọi {q} — {name}', { q: queueLabel(a), name }));
    if (a.patientId === 'p1') notify(t('Đến lượt khám của bác'), t('Mời bác vào {room}.', { room }), 'volume');
    save();
    toast(t('Mời {q} · {name}', { q: queueLabel(a), name }), t('Vào {room}. Màn hình chờ và app bệnh nhân đã cập nhật.', { room }), 'volume');
    go('exam', { id: a.id });
  },
  openExam: id => go('exam', { id }),
  startExam: id => { const a = findAppt(id); a.status = 'in_exam'; audit(docById(DOC_ME).name, t('Bắt đầu khám {code}', { code: a.code })); save(); render(); },
  setDx: x => { const id = cur().id; drafts[id].diagnosis = x; render(); },
  addRx: () => { const dr = drafts[cur().id]; if (dr.rx.some(x => x.med === dr.med)) return toast(t('Thuốc đã có trong đơn'), dr.med, 'pill'); dr.rx.push({ med: dr.med, dose: dr.dose }); render(); },
  rmRx: i => { drafts[cur().id].rx.splice(+i, 1); render(); },
  finishExam: id => {
    const a = findAppt(id), dr = drafts[id], pt = patient(a.patientId), d = docById(DOC_ME);
    if (!dr.diagnosis.trim()) { $('#ex-err').innerHTML = `<div class="alert bad" role="alert">${I.alert}<span>${t('Vui lòng nhập chẩn đoán trước khi hoàn tất.')}</span></div>`; $('#ex-dx').classList.add('err'); $('#ex-dx').focus(); return; }
    const r = { id: uid('r'), patientId: a.patientId, doctorId: DOC_ME, date: a.date, diagnosis: dr.diagnosis.trim(), vitals: { bp: dr.bp || '—', hr: dr.hr || '—' }, notes: dr.notes.trim(), rx: dr.rx.map(x => ({ name: x.med, dose: x.dose, days: 30 })) };
    S.records.push(r);
    Object.assign(a, { status: 'completed', recordId: r.id });
    const n = r.rx.length;
    if (a.patientId === 'p1') {
      const colors = ['#0891B2', '#DB2777', '#65A30D', '#EA580C'];
      dr.rx.forEach((x, i) => { if (!S.meds.some(m => m.name === x.med)) S.meds.push({ id: uid('m'), name: x.med, dose: t('1 viên'), note: t('Theo đơn {doc}', { doc: d.name }), times: DOSES.find(y => y.l === x.dose).times, color: colors[i % colors.length] }); });
      notify(t('Kết quả khám đã có'), n ? t('{doc} đã cập nhật chẩn đoán “{dx}” và {n} thuốc.', { doc: d.name, dx: r.diagnosis, n, s: pl(n) }) : t('{doc} đã cập nhật chẩn đoán “{dx}”.', { doc: d.name, dx: r.diagnosis }), 'file');
    }
    audit(d.name, t('Hoàn tất ca khám {code}, kê {n} thuốc', { code: a.code, n, s: pl(n) }));
    delete drafts[id]; save(); markDone('exam');
    toast(t('Đã lưu hồ sơ bệnh án'), `${pt.name} · ${r.diagnosis}`, 'check', 'ok');
    back();
  },
  schedDay: k => { schedDay = k; render(); },
  // admin
  userFilter: k => { userFilter = k; render(); },
  toggleUser: id => {
    const u = S.users.find(x => x.id === id), isDoc = DOCTORS.some(d => d.id === id);
    const next = isDoc ? !flags(id).active : !u.active;
    if (u) u.active = next;
    if (isDoc) flags(id).active = next;
    audit(t('Quản trị viên'), t(next ? 'Mở khóa tài khoản {name}' : 'Khóa tài khoản {name}', { name: u ? u.name : id }));
    save(); toast(next ? t('Đã kích hoạt') : t('Đã khóa tài khoản'), u ? u.name : '', 'shield'); render();
  },
  interval: v => { S.settings.interval = +v; audit(t('Quản trị viên'), t('Đổi thời lượng ca khám thành {n} phút', { n: v })); save(); toast(t('Đã cập nhật khung giờ'), t('Mỗi ca khám {n} phút — áp dụng ngay cho app và kiosk.', { n: v }), 'sliders'); render(); },
  task: id => {
    const run = {
      book: () => startBooking(),
      conflict: () => {
        const a = futureBooked();
        const other = a && DOCTORS.find(d => d.id !== a.doctorId && bookable(d.id));
        startBooking(other ? { doctorId: other.id, spec: other.spec, date: a.date } : {});
      },
      checkin: () => { apptTab = 'up'; switchTo('patient', [{ s: 'appts' }]); },
      voice: () => switchTo('patient', [{ s: 'assistant' }]),
      med: () => switchTo('patient', [{ s: 'home' }, { s: 'meds' }]),
      exam: () => switchTo('doctor', [{ s: 'queue' }]),
      admin: () => switchTo('admin', [{ s: 'users' }]),
    };
    closeSheet(); run[id]();
  },
  guide: () => sheet(`<h2>${t('Kịch bản demo')}</h2><p class="sub" style="margin-bottom:12px">${t('Chạm vào một kịch bản để đi thẳng tới màn hình đó.')}</p>${tasksHTML()}<button class="btn ghost block mt" data-act="closeSheet">${t('Đóng')}</button>`),
  reset: () => { resetDemo(); bk = {}; chat = null; va = { pending: null }; Object.keys(drafts).forEach(k => delete drafts[k]); nav.patient = [{ s: 'home' }]; nav.doctor = [{ s: 'queue' }]; nav.admin = [{ s: 'overview' }]; closeSheet(); render(true); toast(t('Đã đặt lại dữ liệu demo'), t('Mọi thao tác trước đó đã được xóa.'), 'refresh'); },
};
const IN = {
  q: v => { q = v; $('#doc-list').innerHTML = doctorList(); },
  sym: v => { bk.symptoms = v; },
  ex: (v, el) => { const d = drafts[cur().id]; d[el.dataset.k] = v; if (el.dataset.k === 'diagnosis') el.classList.remove('err'); },
};
const CH = {
  exMed: v => { drafts[cur().id].med = v; },
  exDose: v => { drafts[cur().id].dose = v; },
  role: (v, el) => {
    const u = S.users.find(x => x.id === el.dataset.id), old = u.role;
    if (old === 'admin' && v !== 'admin' && S.users.filter(x => x.role === 'admin').length === 1) { toast(t('Không thể đổi vai trò'), t('Hệ thống phải còn ít nhất 1 Admin.'), 'shield', 'bad'); return render(); }
    u.role = v; audit(t('Quản trị viên'), t('Đổi vai trò {name}: {from} → {to}', { name: u.name, from: ROLE_NAMES[old], to: ROLE_NAMES[v] })); save(); markDone('admin');
    toast(t('Đã cập nhật phân quyền'), `${u.name}: ${ROLE_NAMES[old]} → ${ROLE_NAMES[v]}`, 'shield', 'ok'); render();
  },
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = A[el.dataset.act];
  if (fn) { e.preventDefault(); fn(el.dataset.arg, el); }
});
document.addEventListener('input', e => { const el = e.target.closest('[data-in]'); if (el) IN[el.dataset.in]?.(el.value, el); });
document.addEventListener('change', e => { const el = e.target.closest('[data-ch]'); if (el) CH[el.dataset.ch]?.(el.value, el); });
document.addEventListener('submit', e => { if (e.target.dataset.form === 'va') { e.preventDefault(); const v = $('#va-input').value.trim(); if (v) handleUtter(v); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
onSync(() => render());

// Static page text (title, aria-labels) and the meta description.
tStatic();
const metaDesc = $('meta[name="description"]');
if (metaDesc) metaDesc.content = t(metaDesc.content);
const tick = () => { $('#clock').textContent = clockText(); };
tick(); setInterval(tick, 15000);
render(true);
