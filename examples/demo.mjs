import {addWorkingDays,deadlineStatus,estimateTransactionFees,createChecklist,summarizeChecklist} from '../dist/index.js';
console.log('Illustrative follow-up:',addWorkingDays('2026-12-24',5,{holidays:['2026-12-25']}));
console.log('Contract status:',deadlineStatus('2026-12-25','2027-01-15'));
console.log('Hypothetical fees (paise):',estimateTransactionFees({considerationPaise:500000000,marketValuePaise:550000000,stampDuty:{rateBps:500},registration:{rateBps:100,maximumPaise:3000000}}));
console.log('MIDC review:',summarizeChecklist(createChecklist('midc')));
