import {activeOn} from './domain.mjs';
export function debtReason(lesson,student,mark,today){
 if(!['practice','independent','test'].includes(lesson.kind)||lesson.date>today||!activeOn(student,lesson.date))return null;
 if(lesson.tags?.includes('Рубежный контроль')&&mark?.attendance==='absent')return 'Не аттестован';
 if(lesson.assessment_type==='credit')return mark?.passed?null:'Нет зачёта';
 const grades=mark?.grades??(mark?.grade?[mark.grade]:[]);
 if(grades.some(g=>g>=3))return null;
 return grades.includes(2)?'Нужна пересдача':'Не сдано';
}
