/**
 * @module outreach/templates/zh
 * Simplified Chinese letter templates (same shape as en.js).
 * Families who read Traditional Chinese (often Cantonese speakers) would
 * need a zh-Hant file. Have a native speaker review before sending.
 */
export default {
  code: 'zh',
  name: 'Chinese (Simplified)',
  nativeName: '简体中文',
  dir: 'ltr',
  locale: 'zh-CN',
  greeting: (v) => `尊敬的${v.guardian}：`,
  closing: '感谢您与我们携手合作，',
  contact: (v) => `您可以拨打${v.phone}联系${v.contactName}。`,
  chart: {
    title: '本学年缺课天数',
    typical: (v) => `${v.grade}年级学生的一般水平`,
  },
  letters: {
    checkin: {
      subject: (v) => `${v.student}本学年的出勤情况`,
      paragraphs: (v) => [
        `每一天的学习都很重要，而您对${v.student}的出勤有着很大的影响。我们写这封信，是想和您分享本学年到目前为止的情况。`,
        `自开学以来，${v.student}已缺课${v.absences}天。` +
          (v.showComparison ? `这比${v.grade}年级的大多数学生都多，他们一般缺课约${v.typical}天。` : ''),
        '缺课天数累积得很快。每个月只缺两天，一年下来就大约是18天，足以让学生在阅读和数学上落后。',
        `如果有任何原因让${v.student}难以到校，请告诉我们。我们很乐意提供帮助。`,
      ],
      sms: (v) => `${v.guardian}您好，这里是${v.school}。${v.student}本学年已缺课${v.absences}天，比大多数同学多。每一天都很重要。如有困难，请拨打${v.phone}联系${v.contactName}。我们很乐意帮助。`,
    },
    concern: {
      subject: (v) => `我们希望帮助${v.student}改善出勤`,
      paragraphs: (v) => [
        `我们关心${v.student}，希望这是充实的一学年。我们写信是因为${v.student}到目前为止已缺课${v.absences}天，超过了上课天数的十分之一。`,
        '在这种情况下，即使所有缺课都是请假，学生也会开始落后。' +
          (v.showComparison ? `${v.grade}年级的大多数学生缺课约${v.typical}天。` : ''),
        '许多家庭会遇到交通、健康或照顾孩子等方面的困难。如果这些问题影响了孩子上学，学校可以提供支持，我们希望和您一起解决。',
      ],
      sms: (v) => `${v.guardian}您好，这里是${v.school}。${v.student}已缺课${v.absences}天，超过上课天数的十分之一。我们希望能帮忙，请拨打${v.phone}联系${v.contactName}。`,
    },
    meeting: {
      subject: (v) => `关于${v.student}出勤情况的面谈邀请`,
      paragraphs: (v) => [
        `我们联系您是因为${v.student}本学年已缺课${v.absences}天，大约每${v.oneIn}个上课日就缺一天。我们很担心，也希望能够帮忙。`,
        `我们希望与您当面或通过电话交谈，了解情况并一起制定计划。这不是纪律处分会议。我们唯一的目标是帮助${v.student}重回正轨。`,
        `请拨打${v.phone}联系${v.contactName}，选择一个您方便的时间。`,
      ],
      sms: (v) => `${v.guardian}您好，这里是${v.school}。${v.student}本学年已缺课${v.absences}天，我们希望与您见面，一起制定计划。请拨打${v.phone}联系${v.contactName}。`,
    },
  },
};
