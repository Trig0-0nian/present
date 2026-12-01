/**
 * @module outreach/templates/vi
 * Vietnamese letter templates (same shape as en.js).
 * Have a native speaker on staff review before sending to real families.
 */
export default {
  code: 'vi',
  name: 'Vietnamese',
  nativeName: 'Tiếng Việt',
  dir: 'ltr',
  locale: 'vi-VN',
  greeting: (v) => `Kính gửi ${v.guardian},`,
  closing: 'Cảm ơn quý phụ huynh đã đồng hành cùng nhà trường,',
  contact: (v) => `Quý phụ huynh có thể liên lạc với ${v.contactName} theo số ${v.phone}.`,
  chart: {
    title: 'Số ngày nghỉ học trong năm học này',
    typical: (v) => `Mức thông thường của học sinh lớp ${v.grade}`,
  },
  letters: {
    checkin: {
      subject: (v) => `Tình hình chuyên cần của ${v.student} năm nay`,
      paragraphs: (v) => [
        `Mỗi ngày đến trường đều quan trọng, và quý phụ huynh có vai trò rất lớn trong việc giúp ${v.student} đi học đều đặn. Chúng tôi viết thư này để chia sẻ tình hình từ đầu năm học đến nay.`,
        `Từ đầu năm học, ${v.student} đã nghỉ học ${v.absences} ngày.` +
          (v.showComparison ? ` Con số này cao hơn hầu hết học sinh lớp ${v.grade}, các em thường nghỉ khoảng ${v.typical} ngày.` : ''),
        'Những ngày nghỉ cộng dồn rất nhanh. Chỉ nghỉ hai ngày mỗi tháng cũng sẽ thành khoảng 18 ngày mỗi năm, đủ để các em bị chậm lại môn đọc và môn toán.',
        `Nếu có điều gì khiến ${v.student} khó đến trường, xin vui lòng cho chúng tôi biết. Chúng tôi luôn sẵn sàng giúp đỡ.`,
      ],
      sms: (v) => `Xin chào ${v.guardian}, đây là ${v.school}. ${v.student} đã nghỉ học ${v.absences} ngày từ đầu năm, nhiều hơn hầu hết các bạn cùng lớp. Mỗi ngày đều quan trọng. Nếu có khó khăn, xin gọi ${v.contactName} theo số ${v.phone}. Chúng tôi luôn sẵn sàng giúp đỡ.`,
    },
    concern: {
      subject: (v) => `Chúng tôi muốn hỗ trợ việc đi học của ${v.student}`,
      paragraphs: (v) => [
        `Chúng tôi quan tâm đến ${v.student} và mong em có một năm học thật tốt. Chúng tôi viết thư này vì ${v.student} đã nghỉ học ${v.absences} ngày, tức là hơn 1 trên 10 ngày học.`,
        'Ở mức này, học sinh bắt đầu bị chậm lại, ngay cả khi tất cả các ngày nghỉ đều có phép.' +
          (v.showComparison ? ` Hầu hết học sinh lớp ${v.grade} chỉ nghỉ khoảng ${v.typical} ngày.` : ''),
        'Nhiều gia đình gặp khó khăn về phương tiện đi lại, sức khỏe hoặc việc trông con. Nếu gia đình đang gặp những khó khăn này, nhà trường có các hình thức hỗ trợ và mong được cùng quý phụ huynh tìm cách giải quyết.',
      ],
      sms: (v) => `Xin chào ${v.guardian}, đây là ${v.school}. ${v.student} đã nghỉ học ${v.absences} ngày, hơn 1 trên 10 ngày học. Chúng tôi muốn giúp đỡ. Xin gọi ${v.contactName} theo số ${v.phone}.`,
    },
    meeting: {
      subject: (v) => `Đề nghị gặp mặt về việc đi học của ${v.student}`,
      paragraphs: (v) => [
        `Chúng tôi liên lạc vì ${v.student} đã nghỉ học ${v.absences} ngày trong năm nay, khoảng 1 trên ${v.oneIn} ngày học. Chúng tôi rất lo lắng và muốn giúp đỡ.`,
        `Chúng tôi mong được gặp quý phụ huynh, trực tiếp hoặc qua điện thoại, để hiểu rõ tình hình và cùng nhau lập kế hoạch. Đây không phải là buổi họp kỷ luật. Mục tiêu duy nhất của chúng tôi là giúp ${v.student} theo kịp việc học.`,
        `Xin vui lòng gọi cho ${v.contactName} theo số ${v.phone} để chọn thời gian thuận tiện.`,
      ],
      sms: (v) => `Xin chào ${v.guardian}, đây là ${v.school}. ${v.student} đã nghỉ học ${v.absences} ngày trong năm nay và chúng tôi mong được gặp quý phụ huynh để cùng lập kế hoạch. Xin gọi ${v.contactName} theo số ${v.phone}.`,
    },
  },
};
