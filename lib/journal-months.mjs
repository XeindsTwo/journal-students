export function journalMonths(lessons){return [...new Set(lessons.map(l=>l.date.slice(0,7)))].sort().reverse();}
export function selectedJournalMonth(months,choice,journalId){return choice?.journal===journalId&&(choice?.value==='all'||months.includes(choice?.value))?choice.value:months[0]??'all';}
