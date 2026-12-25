# Indian Legal Toolkit

MIT-licensed TypeScript utilities for Indian legal workflows: configurable dates, fees and due diligence. Not legal advice; verify applicable rules independently.

## Getting started

Requires Node.js 20 or newer.

```sh
npm install
npm test
npm run example
```

Browser demo: [GitHub Pages](https://aniketshinde2001.github.io/Indian-Legal-Toolkit-v0.1.0/) (requires Pages activation).

## API

- `addCalendarDays(start, days)` and `addWorkingDays(start, days, options)` exclude the start date. Dates are YYYY-MM-DD; working days default to Saturday/Sunday weekends, with optional supplied holidays.
- `daysUntil(asOf, deadline)` and `deadlineStatus(asOf, deadline, warningDays)` track deadlines.
- `estimateFee(basePaise, rule)` and `estimateTransactionFees(input)` use integer paise and basis points (100 = 1%). The higher of consideration and market value is an illustrative base, not a universal legal rule.
- `createChecklist(kind)` and `summarizeChecklist(items)` support property, MIDC and contract reviews. A checklist is not a legal opinion.

Contributions welcome: see CONTRIBUTING.md. No statutory rates or holiday calendars are supplied. Do not submit confidential client information in issues.
