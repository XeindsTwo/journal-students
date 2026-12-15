import test from 'node:test';import assert from 'node:assert/strict';import {applyMark} from '../lib/mark-operations.mjs';import {MarkQueue} from '../lib/mark-queue.mjs';
const mark={lesson_id:1,student_id:2,kind:'test',grades:[],grade:null,attendance:'unknown'};
test('в тесте новая оценка заменяет прежнюю и сохраняет Н',()=>{let m=applyMark(mark,{operation:'toggle-attendance',attendance:'absent'});m=applyMark(m,{operation:'add-grade',grade:5});m=applyMark(m,{operation:'add-grade',grade:3});assert.deepEqual(m.grades,[3]);assert.equal(m.grade,3);assert.equal(m.attendance,'absent');assert.equal(applyMark(m,{operation:'toggle-attendance',attendance:'absent'}).attendance,'unknown');});
test('О в тестах недоступна, обычная пара сохраняет прежние правила',()=>{assert.throws(()=>applyMark(mark,{operation:'attendance',attendance:'late'}));assert.throws(()=>applyMark(mark,{operation:'toggle-attendance',attendance:'late'}));let m={...mark,kind:'lesson'};m=applyMark(m,{operation:'add-grade',grade:5});m=applyMark(m,{operation:'add-grade',grade:4});m=applyMark(m,{operation:'toggle-attendance',attendance:'late'});assert.deepEqual(m.grades,[5,4]);assert.equal(m.attendance,'late');});
test('быстрый ввод в пустую ячейку теста сразу показывает только последнюю оценку',async()=>{const sent=[];const queue=new MarkQueue(async batch=>{sent.push(batch);return {marks:[{...mark,grades:[3],grade:3}]};},0);queue.enqueue({lesson_id:1,student_id:2,kind:'test',operation:'add-grade',grade:5});queue.enqueue({lesson_id:1,student_id:2,kind:'test',operation:'add-grade',grade:3});assert.deepEqual(queue.snapshot.marks[0].grades,[3]);await queue.flush();assert.deepEqual(queue.snapshot.marks[0].grades,[3]);assert.equal(sent[0].operations.length,2);});

for(const kind of ['practice','test','independent']){
 test(kind+': исправление сохраняет двойку и заменяет только второй результат',()=>{
  let cell={...mark,kind,attendance:'absent'};
  const put=grade=>cell=applyMark(cell,{operation:'add-grade',grade});
  put(2);put(2);assert.deepEqual(cell.grades,[2]);
  put(4);assert.deepEqual(cell.grades,[2,4]);assert.equal(cell.grade,4);
  put(5);assert.deepEqual(cell.grades,[2,5]);assert.equal(cell.attendance,'absent');
  assert.equal(applyMark(cell,{operation:'remove-grade',grade:5,index:1}).grade,2);
 });
}
test('РК остаётся с одной оценкой',()=>assert.deepEqual(applyMark({...mark,checkpoint:true,grades:[2]},{operation:'add-grade',grade:5}).grades,[5]));
