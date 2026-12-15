export function applyMark(mark, edit) {
 const grades=[...(mark.grades??[])];let attendance=mark.attendance;let overdue=mark.overdue;let passed=mark.passed;const assessment_type=edit.assessment_type??mark.assessment_type;const credit=assessment_type==='credit';const kind=mark.kind??edit.kind;const isTest=kind==='test'||kind==='practice', independent=kind==='independent';
 if((isTest||independent)&&['attendance','toggle-attendance'].includes(edit.operation)&&edit.attendance==='late')throw Error('Для этой работы нет отметки О');
 switch(edit.operation){
 case 'passed':if(kind!=='practice'||!credit||typeof edit.passed!=='boolean')throw Error('Зачёт доступен только для зачётной практической');passed=edit.passed;break;
 case 'add-grade':if(credit)throw Error('Для зачёта используйте галочку');if(![2,3,4,5].includes(edit.grade))throw Error('Выберите оценку');
 if((isTest||independent)&&grades[0]===2&&!(mark.checkpoint??edit.checkpoint)){
  grades.length=1;
  if(edit.grade!==2)grades.push(edit.grade);
 }else{
  if(independent&&grades.length>=2)throw Error('В самостоятельной уже две оценки');
  if(!isTest&&grades.length>=100)throw Error('В одной ячейке уже 100 оценок');
  if(isTest)grades.length=0;
  grades.push(edit.grade);
 }
 break;
 case 'remove-grade':if(edit.index===undefined||grades[edit.index]!==edit.grade)throw Error('Оценки изменились. Обновите журнал');grades.splice(edit.index,1);break;
 case 'attendance':case 'toggle-attendance':if(!(independent?['unknown','absent']:['unknown','absent','late']).includes(edit.attendance)||(edit.operation==='toggle-attendance'&&edit.attendance==='unknown'))throw Error('Выберите Н или О');attendance=edit.operation==='toggle-attendance'&&attendance===edit.attendance?'unknown':edit.attendance;break;
 case 'overdue':if(kind!=='practice'||typeof edit.overdue!=='boolean')throw Error('Отметка срока доступна только для практической');overdue=edit.overdue;break;
 case 'clear-grades':grades.length=0;break;
 case 'clear':passed=false;grades.length=0;attendance='unknown';if(kind==='practice')overdue=false;break;
 default:throw Error('Неизвестное действие');
 }
 return {...mark,...(assessment_type?{assessment_type}:{}),...(passed===undefined?{}:{passed}),...((isTest||independent)?{kind}:{}),...(overdue===undefined?{}:{overdue}),grades,grade:grades.at(-1)??null,attendance};
}
