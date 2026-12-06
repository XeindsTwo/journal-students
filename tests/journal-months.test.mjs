import test from 'node:test';
import assert from 'node:assert/strict';
import {journalMonths,selectedJournalMonth} from '../lib/journal-months.mjs';
test('Последний месяц выбирается по датам занятий с учётом года',()=>{const months=journalMonths([{date:'2026-11-30'},{date:'2027-01-03'},{date:'2026-12-01'},{date:'2026-12-02'}]);assert.deepEqual(months,['2027-01','2026-12','2026-11']);assert.equal(selectedJournalMonth(months,null,1),'2027-01');});
test('Выбор месяца и всех месяцев сохраняется в предмете и сбрасывается при смене предмета',()=>{const months=['2026-12','2026-11'];assert.equal(selectedJournalMonth(months,{journal:1,value:'2026-11'},1),'2026-11');assert.equal(selectedJournalMonth(months,{journal:1,value:'all'},1),'all');assert.equal(selectedJournalMonth(months,{journal:1,value:'2026-11'},2),'2026-12');assert.equal(selectedJournalMonth(months,{journal:1,value:'2026-10'},1),'2026-12');assert.equal(selectedJournalMonth([],null,1),'all');});
