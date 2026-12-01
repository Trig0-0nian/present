/**
 * @module outreach/templates/ar
 * Arabic letter templates (same shape as en.js). Right-to-left.
 *
 * Names, phone numbers and counts are wrapped in Unicode bidi isolates
 * (FSI ... PDI) so a Latin-script name or "(503) 555-0142" never scrambles
 * the right-to-left sentence around it. Counts are phrased as
 * "number of days absent: N" to avoid Arabic's number-noun agreement rules.
 * Have a native speaker on staff review before sending to real families.
 */
const iso = (x) => `⁨${x}⁩`;

const oneInPhrase = (k) => (k <= 2 ? 'أي نحو نصف الأيام الدراسية' : `أي نحو يوم واحد من كل ${iso(k)} أيام دراسية`);

export default {
  code: 'ar',
  name: 'Arabic',
  nativeName: 'العربية',
  dir: 'rtl',
  locale: 'ar-u-nu-latn',
  greeting: (v) => `حضرة ولي الأمر ${iso(v.guardian)} المحترم،`,
  closing: 'شكرًا لتعاونكم،',
  contact: (v) => `يمكنكم التواصل مع ${iso(v.contactName)} على الرقم ${iso(v.phone)}.`,
  chart: {
    title: 'أيام الغياب في هذا العام الدراسي',
    typical: (v) => `الطالب المعتاد في الصف ${iso(v.grade)}`,
  },
  letters: {
    checkin: {
      subject: (v) => `حضور ${iso(v.student)} هذا العام الدراسي`,
      paragraphs: (v) => [
        `كل يوم دراسي مهم، ولكم دور كبير في انتظام ${iso(v.student)} في الحضور. نكتب إليكم لنطلعكم على وضع الحضور منذ بداية هذا العام.`,
        `عدد أيام غياب ${iso(v.student)} منذ بداية العام الدراسي: ${iso(v.absences)}.` +
          (v.showComparison ? ` وهذا أكثر من معظم طلاب الصف ${iso(v.grade)}، إذ يبلغ الغياب المعتاد لديهم ${iso(v.typical)}.` : ''),
        'أيام الغياب تتراكم بسرعة. فالغياب يومين فقط في الشهر يعني نحو 18 يومًا في السنة، وهذا يكفي للتأخر في القراءة والرياضيات.',
        `إذا كان هناك ما يصعّب على ${iso(v.student)} الحضور إلى المدرسة، فيرجى إخبارنا. نحن هنا للمساعدة.`,
      ],
      sms: (v) => `مرحبًا ${iso(v.guardian)}، معكم ${iso(v.school)}. عدد أيام غياب ${iso(v.student)} هذا العام: ${iso(v.absences)}، وهذا أكثر من معظم زملاء الصف. كل يوم مهم. إذا كانت هناك صعوبة، يرجى الاتصال بـ${iso(v.contactName)} على ${iso(v.phone)}. نحن هنا للمساعدة.`,
    },
    concern: {
      subject: (v) => `نود المساعدة في انتظام حضور ${iso(v.student)}`,
      paragraphs: (v) => [
        `نحن نهتم بـ${iso(v.student)} ونريد أن يكون هذا العام الدراسي ناجحًا. نكتب إليكم لأن عدد أيام غياب ${iso(v.student)} حتى الآن بلغ ${iso(v.absences)}، أي أكثر من يوم واحد من كل 10 أيام دراسية.`,
        'عند هذا المستوى يبدأ الطلاب في التأخر دراسيًا، حتى لو كانت جميع الغيابات بعذر.' +
          (v.showComparison ? ` الغياب المعتاد لدى معظم طلاب الصف ${iso(v.grade)} هو ${iso(v.typical)}.` : ''),
        'تواجه عائلات كثيرة صعوبات مثل المواصلات أو الصحة أو رعاية الأطفال. إذا كان أي من ذلك يعيق الحضور، فلدينا دعم يمكن أن يساعد، ونود العمل على ذلك معكم.',
      ],
      sms: (v) => `مرحبًا ${iso(v.guardian)}، معكم ${iso(v.school)}. بلغ عدد أيام غياب ${iso(v.student)} ${iso(v.absences)}، أي أكثر من يوم من كل 10 أيام دراسية. نريد المساعدة، يرجى الاتصال بـ${iso(v.contactName)} على ${iso(v.phone)}.`,
    },
    meeting: {
      subject: (v) => `طلب اجتماع بشأن حضور ${iso(v.student)}`,
      paragraphs: (v) => [
        `نتواصل معكم لأن عدد أيام غياب ${iso(v.student)} هذا العام بلغ ${iso(v.absences)}، ${oneInPhrase(v.oneIn)}. نحن قلقون ونريد المساعدة.`,
        `نود أن نلتقي بكم، حضوريًا أو عبر الهاتف، لنفهم ما يحدث ونضع خطة معًا. هذا ليس اجتماعًا تأديبيًا، وهدفنا الوحيد هو مساعدة ${iso(v.student)} على العودة إلى المسار الصحيح.`,
        `يرجى الاتصال بـ${iso(v.contactName)} على الرقم ${iso(v.phone)} لاختيار الوقت المناسب لكم.`,
      ],
      sms: (v) => `مرحبًا ${iso(v.guardian)}، معكم ${iso(v.school)}. بلغ عدد أيام غياب ${iso(v.student)} هذا العام ${iso(v.absences)}، ونود الاجتماع بكم لوضع خطة معًا. يرجى الاتصال بـ${iso(v.contactName)} على ${iso(v.phone)}.`,
    },
  },
};
