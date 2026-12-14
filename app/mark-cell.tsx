"use client";
import * as ContextMenu from "@radix-ui/react-context-menu";
import {Check,Clock,UserX,CalendarX,Eraser,BadgeCheck,CircleAlert,X} from "lucide-react";
import type {Mark} from "@/lib/types";
import {type KeyboardEvent,type RefCallback} from "react";
import {journalKeyAction} from "@/lib/journal-keyboard.mjs";
export type MarkEdit={passed?:boolean;overdue?:boolean;operation:"passed"|"overdue"|"add-grade"|"remove-grade"|"attendance"|"toggle-attendance"|"clear-grades"|"clear";grade?:number;index?:number;attendance?:"unknown"|"absent"|"late"};
type Props={checkpoint?:boolean;credit?:boolean;practice?:boolean;independent?:boolean;isTest?:boolean;mark?:Mark;disabled:boolean;label:string;onEdit:(edit:MarkEdit)=>unknown;cellRef?:RefCallback<HTMLButtonElement>;tabIndex?:number;onFocus?:()=>void;onNavigate?:(row:number,column:number)=>void};
const choices=[{value:5,Icon:BadgeCheck},{value:4,Icon:BadgeCheck},{value:3,Icon:BadgeCheck},{value:2,Icon:CircleAlert}];
export function MarkCell({checkpoint=false,credit=false,practice=false,independent=false,isTest=false,mark,disabled,label,onEdit,cellRef,tabIndex,onFocus,onNavigate}:Props){
 function keyboard(event:KeyboardEvent<HTMLButtonElement>){
 if(!onNavigate||disabled)return;
 if(event.key==="ContextMenu"||(event.shiftKey&&event.key==="F10")){event.preventDefault();const cell=event.currentTarget;const rect=cell.getBoundingClientRect();cell.dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true,clientX:rect.left+rect.width/2,clientY:rect.bottom}));return;}
 const action=journalKeyAction(event);if(!action)return;if((isTest||independent)&&action.kind==="attendance"&&action.attendance==="late"){event.preventDefault();return;}event.preventDefault();event.stopPropagation();
 if(action.kind==="move")onNavigate(action.row!,action.column!);
 else if(action.kind==="escape")event.currentTarget.blur();
 else if(action.kind==="grade"&&!credit)void onEdit({operation:"add-grade",grade:action.grade});
 else if(action.kind==="attendance")void onEdit({operation:"toggle-attendance",attendance:action.attendance as "absent"|"late"});
 }
 const attendance=mark?.attendance??"unknown",grades=credit?[]:mark?.grades??(mark?.grade?[mark.grade]:[]);
 function items(){
 const {Item,Separator}=ContextMenu;
 return <>
 {credit?<ContextMenu.CheckboxItem className="mark-menu-item" disabled={disabled} checked={mark?.passed??false} onCheckedChange={passed=>onEdit({operation:"passed",passed})}><span className="mark-indicator grade-5"><Check size={16}/></span>Зачёт{mark?.passed&&<Check size={16} className="menu-check"/>}</ContextMenu.CheckboxItem>:choices.map(({value,Icon})=><Item key={value} className="mark-menu-item" disabled={disabled||(!isTest&&grades.length>=(independent?2:100))} onSelect={()=>onEdit({operation:"add-grade",grade:value})}><span className={`mark-indicator grade-${value}`}><Icon size={16}/></span>Поставить {value}</Item>)}
 <Separator className="menu-separator"/>
 <Item className="mark-menu-item" disabled={disabled} onSelect={()=>onEdit({operation:"toggle-attendance",attendance:"absent"})}><span className="mark-indicator absent"><UserX size={16}/></span>{checkpoint?(attendance==="absent"?"Убрать Н/а":"Не аттестован"):attendance==="absent"?"Убрать Н":practice?"Не был на старте (Н)":independent?"Не был (Н)":"Поставить Н"}{attendance==="absent"&&<Check size={16} className="menu-check"/>}</Item>
 {practice&&<Item className="mark-menu-item" disabled={disabled} onSelect={()=>onEdit({operation:"overdue",overdue:!mark?.overdue})}><span className="mark-indicator overdue-badge"><CalendarX size={16}/></span>{mark?.overdue?"Снять отметку о просрочке":"Не сдал в срок"}</Item>}
 {!isTest&&!independent&&<Item className="mark-menu-item" disabled={disabled} onSelect={()=>onEdit({operation:"toggle-attendance",attendance:"late"})}><span className="mark-indicator late"><Clock size={16}/></span>{attendance==="late"?"Убрать О":"Поставить О"}{attendance==="late"&&<Check size={16} className="menu-check"/>}</Item>}
 {grades.length>0&&<><Separator className="menu-separator"/>{grades.map((grade,index)=><Item key={index} className="mark-menu-item" disabled={disabled} onSelect={()=>onEdit({operation:"remove-grade",grade,index})}><span className={`mark-badge grade-${grade}`}>{grade}</span>{isTest?"Убрать оценку":"Убрать оценку №"+(index+1)}<X size={15} className="menu-check"/></Item>)}</>}
 <Separator className="menu-separator"/>
 {!credit&&<Item className="mark-menu-item" disabled={disabled||grades.length===0} onSelect={()=>onEdit({operation:"clear-grades"})}><Eraser size={16}/>{isTest?"Убрать оценку":"Убрать все оценки"}</Item>}
 <Item className="mark-menu-item" disabled={disabled||!(independent?["absent"]:["absent","late"]).includes(attendance)} onSelect={()=>onEdit({operation:"attendance",attendance:"unknown"})}><Eraser size={16}/>{checkpoint?"Убрать Н/а":(isTest||independent)?"Убрать Н":"Убрать Н / О"}</Item>
 <Item className="mark-menu-item" disabled={disabled} onSelect={()=>onEdit({operation:"clear"})}><Eraser size={16}/>Очистить ячейку</Item>
 </>;
 }
 return <ContextMenu.Root>
 <ContextMenu.Trigger asChild disabled={disabled}>
 <button ref={cellRef} tabIndex={tabIndex} onFocus={onFocus} onKeyDownCapture={keyboard} className="mark-cell" aria-label={label} aria-keyshortcuts={"ArrowUp ArrowDown ArrowLeft ArrowRight Enter Shift+F10 N"+(credit?"":" 2 3 4 5")+((isTest||independent)?"":" O")}>
 {attendance==="absent"&&<span className="mark-badge absent">{checkpoint?"Н/а":"Н"}</span>}
 {attendance==="late"&&<span className="mark-badge late">О</span>}
 {practice&&mark?.overdue&&<span className="mark-badge overdue-badge" title="Не сдал в срок">!</span>}
 {credit&&mark?.passed&&<span className="mark-badge grade-5" aria-label="Зачёт"><Check size={16}/></span>}
 {grades.map((grade,index)=><span key={index} className={`mark-badge grade-${grade}`}>{grade}</span>)}
 {grades.length===0&&!(credit&&mark?.passed)&&!mark?.overdue&&!["absent","late"].includes(attendance)&&<span className="unknown-dot">·</span>}
 </button></ContextMenu.Trigger>
 <ContextMenu.Portal><ContextMenu.Content className="mark-menu context-mark-menu" collisionPadding={12} sticky="always" avoidCollisions>{items()}</ContextMenu.Content></ContextMenu.Portal>
 </ContextMenu.Root>;
}
