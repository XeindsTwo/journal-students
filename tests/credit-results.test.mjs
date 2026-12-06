import test from 'node:test';
import assert from 'node:assert/strict';
import {applyMark} from '../lib/mark-operations.mjs';
import {MarkQueue} from '../lib/mark-queue.mjs';
const mark={lesson_id:1,student_id:1,kind:'practice',assessment_type:'credit',grades:[4],grade:4,attendance:'absent',overdue:true};
test('Зачёт переключается независимо от Н, просрочки и сохранённых старых оценок',()=>{
 const passed=applyMark(mark,{operation:'passed',passed:true});assert.equal(passed.passed,true);assert.equal(passed.attendance,'absent');assert.equal(passed.overdue,true);assert.deepEqual(passed.grades,[4]);
 assert.equal(applyMark(passed,{operation:'passed',passed:false}).passed,false);
 assert.equal(applyMark(passed,{operation:'clear'}).passed,false);
 assert.throws(()=>applyMark(mark,{operation:'add-grade',grade:5}));
 assert.throws(()=>applyMark({...mark,assessment_type:'grade'},{operation:'passed',passed:true}));
});
test('Зачёт в пустой ячейке отображается сразу и не теряется в очереди',async()=>{
 const q=new MarkQueue(async batch=>({marks:[applyMark({...mark,grades:[],grade:null},batch.operations[0])]}),10000);
 q.enqueue({lesson_id:1,student_id:1,kind:'practice',assessment_type:'credit',operation:'passed',passed:true});assert.equal(q.getSnapshot().marks[0].passed,true);await q.drain();assert.equal(q.getSnapshot().marks[0].passed,true);
});
