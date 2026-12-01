/**
 * @module outreach/templates/es
 * Spanish letter templates (same shape as en.js).
 * Have a native speaker on staff review before sending to real families.
 */
const days = (n) => `${n} ${n === 1 ? 'día' : 'días'}`;

export default {
  code: 'es',
  name: 'Spanish',
  nativeName: 'Español',
  dir: 'ltr',
  locale: 'es-US',
  greeting: (v) => `Estimado/a ${v.guardian}:`,
  closing: 'Gracias por su colaboración,',
  contact: (v) => `Puede comunicarse con ${v.contactName} al ${v.phone}.`,
  chart: {
    title: 'Días de ausencia en este año escolar',
    typical: (v) => `Estudiante típico de ${v.grade}.º grado`,
  },
  letters: {
    checkin: {
      subject: (v) => `La asistencia de ${v.student} este año`,
      paragraphs: (v) => [
        `Cada día de clases cuenta, y usted hace una gran diferencia en la asistencia de ${v.student}. Le escribimos para compartir cómo va hasta ahora este año.`,
        `${v.student} ha faltado a la escuela ${days(v.absences)} desde que empezó el año.` +
          (v.showComparison ? ` Eso es más que la mayoría de los estudiantes de ${v.grade}.º grado, que han faltado alrededor de ${days(v.typical)}.` : ''),
        'Las ausencias se acumulan rápido. Faltar solo dos días al mes suma unos 18 días al año, suficiente para quedarse atrás en lectura y matemáticas.',
        `Si algo le está dificultando a ${v.student} llegar a la escuela, por favor avísenos. Estamos aquí para ayudar.`,
      ],
      sms: (v) => `Hola, ${v.guardian}. Le escribe ${v.school}. ${v.student} ha faltado ${days(v.absences)} a la escuela este año, más que la mayoría de sus compañeros. Cada día cuenta. Si algo dificulta la asistencia, llame a ${v.contactName} al ${v.phone}. Estamos para ayudar.`,
    },
    concern: {
      subject: (v) => `Queremos ayudar con la asistencia de ${v.student}`,
      paragraphs: (v) => [
        `Nos importa ${v.student} y queremos que este sea un buen año escolar. Le escribimos porque ${v.student} ha faltado ${days(v.absences)} hasta ahora, más de 1 de cada 10 días de clases.`,
        'A este nivel, los estudiantes empiezan a quedarse atrás, aunque todas las ausencias sean justificadas.' +
          (v.showComparison ? ` La mayoría de los estudiantes de ${v.grade}.º grado han faltado alrededor de ${days(v.typical)}.` : ''),
        'Muchas familias enfrentan obstáculos como el transporte, la salud o el cuidado de niños. Si alguno de estos le está afectando, tenemos apoyos que pueden ayudar y queremos trabajar en esto junto con usted.',
      ],
      sms: (v) => `Hola, ${v.guardian}. Le escribe ${v.school}. ${v.student} ha faltado ${days(v.absences)} este año, más de 1 de cada 10 días de clases. Queremos ayudar. Llame a ${v.contactName} al ${v.phone}.`,
    },
    meeting: {
      subject: (v) => `Solicitud de reunión sobre la asistencia de ${v.student}`,
      paragraphs: (v) => [
        `Nos comunicamos con usted porque ${v.student} ha faltado ${days(v.absences)} a la escuela este año, aproximadamente 1 de cada ${v.oneIn} días de clases. Estamos preocupados y queremos ayudar.`,
        `Nos gustaría reunirnos con usted, en persona o por teléfono, para entender qué está pasando y hacer un plan juntos. No es una reunión disciplinaria. Nuestro único objetivo es ayudar a ${v.student} a ponerse al día.`,
        `Por favor llame a ${v.contactName} al ${v.phone} para elegir un horario que le convenga.`,
      ],
      sms: (v) => `Hola, ${v.guardian}. Le escribe ${v.school}. ${v.student} ha faltado ${days(v.absences)} este año y nos gustaría reunirnos con usted para hacer un plan juntos. Llame a ${v.contactName} al ${v.phone}.`,
    },
  },
};
