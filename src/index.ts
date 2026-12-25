/** Date-only calculations use UTC to avoid time-zone shifts. */
const DAY = 86400000;
function parseDate(value: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new RangeError('Use YYYY-MM-DD');
  const t = Date.parse(value + 'T00:00:00Z');
  if (!Number.isFinite(t) || new Date(t).toISOString().slice(0,10) !== value) throw new RangeError('Invalid calendar date');
  return t;
}
function iso(t: number): string {
  const s = new Date(t).toISOString();
  if (!/^\d{4}-/.test(s)) throw new RangeError('Date outside supported range');
  return s.slice(0,10);
}
function count(n: number): void {
  if (!Number.isSafeInteger(n) || n < 0 || n > 100000) throw new RangeError('Day count must be an integer between 0 and 100000');
}
export function addCalendarDays(start: string, days: number): string {
  count(days); return iso(parseDate(start) + days * DAY);
}
export interface WorkingDayOptions { holidays?: readonly string[]; weekend?: readonly number[] }
export function addWorkingDays(start: string, days: number, options: WorkingDayOptions = {}): string {
  count(days); let t = parseDate(start);
  const weekends = new Set(options.weekend ?? [0,6]);
  if ([...weekends].some(d => !Number.isInteger(d) || d < 0 || d > 6) || weekends.size === 7) throw new RangeError('Invalid weekend configuration');
  const holidays = new Set((options.holidays ?? []).map(parseDate));
  while (days > 0) { t += DAY; if (!weekends.has(new Date(t).getUTCDay()) && !holidays.has(t)) days--; }
  return iso(t);
}
export function daysUntil(asOf: string, deadline: string): number { return (parseDate(deadline)-parseDate(asOf))/DAY; }
export function deadlineStatus(asOf: string, deadline: string, warningDays = 30): 'overdue'|'due-today'|'upcoming'|'future' {
  count(warningDays); const n = daysUntil(asOf, deadline);
  return n < 0 ? 'overdue' : n === 0 ? 'due-today' : n <= warningDays ? 'upcoming' : 'future';
}
export interface FeeRule { rateBps: number; minimumPaise?: number; maximumPaise?: number; fixedPaise?: number }
function money(n: number): void { if (!Number.isSafeInteger(n) || n < 0) throw new RangeError('Money must be non-negative safe integer paise'); }
export function estimateFee(basePaise: number, rule: FeeRule): number {
  money(basePaise); money(rule.rateBps); const min = rule.minimumPaise ?? 0; const max = rule.maximumPaise ?? Number.MAX_SAFE_INTEGER; const fixed = rule.fixedPaise ?? 0;
  money(min); money(max); money(fixed); if (min > max) throw new RangeError('Minimum exceeds maximum');
  const raw = (BigInt(basePaise)*BigInt(rule.rateBps)+5000n)/10000n + BigInt(fixed);
  return Number(raw < BigInt(min) ? BigInt(min) : raw > BigInt(max) ? BigInt(max) : raw);
}
export function estimateTransactionFees(input: { considerationPaise: number; marketValuePaise: number; stampDuty: FeeRule; registration: FeeRule }) {
  money(input.considerationPaise); money(input.marketValuePaise);
  const basePaise = Math.max(input.considerationPaise,input.marketValuePaise);
  const stampDutyPaise = estimateFee(basePaise,input.stampDuty); const registrationPaise = estimateFee(basePaise,input.registration);
  const totalPaise = stampDutyPaise + registrationPaise; money(totalPaise);
  return {basePaise, stampDutyPaise, registrationPaise, totalPaise};
}
export type ReviewStatus = 'pending'|'verified'|'issue'|'not-applicable';
export interface ReviewItem { id: string; label: string; status: ReviewStatus; notes?: string }
const templates = {
  property: ['Review title chain and ownership','Check encumbrances and litigation','Review land records and boundaries','Check land use and required approvals','Verify signatory authority','Review stamp duty and registration requirements'],
  midc: ['Review allotment and lease documents','Check transfer or assignment restrictions','Verify MIDC dues and permissions','Review permitted use and construction compliance','Check lender or other third-party consents','Review execution and registration requirements'],
  contract: ['Verify parties and signatory authority','Review term and renewal provisions','Review payment obligations','Review termination and notice clauses','Review liability and indemnity','Review governing law and dispute resolution']
} as const;
export function createChecklist(kind: keyof typeof templates): ReviewItem[] {
  if (!Object.hasOwn(templates,kind)) throw new RangeError('Unknown checklist type');
  return templates[kind].map((label,i)=>({id:`${kind}-${i+1}`,label,status:'pending'}));
}
export function summarizeChecklist(items: readonly ReviewItem[]) {
  const totals = {pending:0,verified:0,issue:0,'not-applicable':0}; const ids = new Set<string>();
  for (const item of items) { if (ids.has(item.id)) throw new RangeError('Duplicate item ID'); ids.add(item.id); if (!Object.hasOwn(totals,item.status)) throw new RangeError('Invalid review status'); totals[item.status]++; }
  return {...totals,total:items.length,complete:totals.pending===0 && totals.issue===0};
}
