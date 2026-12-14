"use client";
import {useState} from 'react';
import type {Data,Mark} from '@/lib/types';
import {debtReason} from '@/lib/debts.mjs';
import {CustomSelect} from './ui';
export function Debts({data,groupId,marks}:{data:Data;groupId:number;marks:Mark[]}){
 const [subject,setSubject]=useState('all');
 const journals=data.journals.filter(j=>j.group_id===groupId).sort((a,b)=>a.short_name.localeCompare(b.short_name,'ru',{numeric:true}));
 const current=journals.some(j=>String(j.id)===subject)?subject:'all';
 const ids=new Set(journals.filter(j=>current==='all'||String(j.id)===current).map(j=>j.id));
 const now=new Date(),today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 const map=new Map(marks.map(m=>[m.lesson_id+':'+m.student_id,m]));
 const students=data.students.filter(s=>s.group_id===groupId).map(student=>({student,debts:data.lessons.filter(l=>ids.has(l.journal_id)).flatMap(lesson=>{const reason=debtReason(lesson,student,map.get(lesson.id+':'+student.id),today);return reason?[{lesson,reason}]:[];})})).filter(s=>s.debts.length);
 return <div className="debts-view"><div className="debts-controls"><CustomSelect label="Предмет для долгов" value={current} onValueChange={setSubject} options={[{value:'all',label:'Все предметы группы'},...journals.map(j=>({value:String(j.id),label:j.short_name+' · '+j.name}))]}/><p>За всё время · Не сдано, нет зачёта или нужна пересдача. Будущие работы не учитываются.</p></div>{students.length?students.map(({student,debts})=><section className="debt-student" key={student.id}><h3>{student.name} <span>{debts.length}</span></h3>{journals.map(journal=>{
 const items=debts.filter(d=>d.lesson.journal_id===journal.id).sort((a,b)=>a.lesson.date.localeCompare(b.lesson.date));
 if(!items.length)return null;
 return <section className="debt-subject" key={journal.id}><h4>{journal.short_name}</h4><div className="debt-cards">{items.map(({lesson,reason})=><a className="debt-work" key={lesson.id} href={'/journals/'+lesson.journal_id}><span>{lesson.tags.includes('Рубежный контроль')?'':lesson.kind==='practice'?'П.р. №'+lesson.practice_no+' · ':lesson.kind==='test'?'Тест · ':''}{lesson.title}</span><small>{lesson.tags.includes("Без точной даты")?"Без точной даты":lesson.date.slice(8)+'.'+lesson.date.slice(5,7)+'.'+lesson.date.slice(0,4)} · {reason}</small></a>)}</div></section>})}</section>):<div className="empty"><h2>Долгов нет</h2><p>По выбранным предметам все работы сданы.</p></div>}</div>;
}
