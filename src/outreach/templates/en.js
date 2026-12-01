/**
 * @module outreach/templates/en
 * English letter templates. Every language file exports the same shape so
 * composeLetter() can treat them interchangeably.
 *
 * Wording follows what the nudge-letter studies found works: state the
 * student's actual absence count (families usually underestimate it),
 * compare it with a typical classmate, stress that the family matters,
 * and offer help. No threats, no truancy language.
 */
const days = (n) => `${n} ${n === 1 ? 'day' : 'days'}`;

export default {
  code: 'en',
  name: 'English',
  nativeName: 'English',
  dir: 'ltr',
  locale: 'en-US',
  greeting: (v) => `Dear ${v.guardian},`,
  closing: 'Thank you for partnering with us,',
  contact: (v) => `You can reach ${v.contactName}, ${v.contactRole}, at ${v.phone}.`,
  chart: {
    title: 'Days absent this school year',
    typical: (v) => `Typical student in grade ${v.grade}`,
  },
  letters: {
    checkin: {
      subject: (v) => `${v.student}'s attendance this year`,
      paragraphs: (v) => [
        `Every school day counts, and you make a big difference in ${v.student}'s attendance. We're writing to share where things stand so far this year.`,
        `${v.student} has missed ${days(v.absences)} of school since the year began.` +
          (v.showComparison ? ` That's more than most students in grade ${v.grade}, who have missed about ${days(v.typical)}.` : ''),
        'Absences add up quickly. Missing just two days a month adds up to about 18 days a year, which is enough to fall behind in reading and math.',
        `If something is making it hard for ${v.student} to get to school, please let us know. We're here to help.`,
      ],
      sms: (v) => `Hi ${v.guardian}, this is ${v.school}. ${v.student} has missed ${days(v.absences)} of school so far this year, more than most classmates. Every day counts. If something is making attendance hard, call ${v.contactName} at ${v.phone}. We're here to help.`,
    },
    concern: {
      subject: (v) => `We'd like to help with ${v.student}'s attendance`,
      paragraphs: (v) => [
        `We care about ${v.student} and want this to be a strong school year. We're writing because ${v.student} has missed ${days(v.absences)} of school so far, more than 1 in every 10 school days.`,
        'At this level, students start to fall behind, even when every absence is excused.' +
          (v.showComparison ? ` Most students in grade ${v.grade} have missed about ${days(v.typical)}.` : ''),
        "Many families run into obstacles like transportation, health, or childcare. If any of these are getting in the way, we have support that can help, and we'd like to work on it with you.",
      ],
      sms: (v) => `Hi ${v.guardian}, this is ${v.school}. ${v.student} has missed ${days(v.absences)} of school so far, more than 1 in every 10 school days. We'd like to help. Please call ${v.contactName} at ${v.phone}.`,
    },
    meeting: {
      subject: (v) => `Request to meet about ${v.student}'s attendance`,
      paragraphs: (v) => [
        `We're reaching out because ${v.student} has missed ${days(v.absences)} of school this year, about 1 in every ${v.oneIn} school days. We're concerned, and we want to help.`,
        `We'd like to meet with you, in person or by phone, to understand what's happening and make a plan together. This is not a disciplinary meeting. Our only goal is to help ${v.student} get back on track.`,
        `Please call ${v.contactName} at ${v.phone} to choose a time that works for you.`,
      ],
      sms: (v) => `Hi ${v.guardian}, this is ${v.school}. ${v.student} has missed ${days(v.absences)} of school this year, and we'd like to meet with you to make a plan together. Please call ${v.contactName} at ${v.phone}.`,
    },
  },
};
