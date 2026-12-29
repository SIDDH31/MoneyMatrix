# MoneyMatrix review, 29 December 2026

## What users see

| Area | Method and boundaries |
| --- | --- |
| Dashboard | [Net worth](https://www.investor.gov/introduction-investing/investing-basics/save-and-invest/figure-out-your-finances) is active bank balances plus assets less liabilities. Goal progress is tracked separately. Cash coverage divides bank balances and cash equivalents by monthly budget. These inputs are self-reported. |
| Savings | The [BEA definition](https://www.bea.gov/data/income-saving/personal-saving-rate) uses disposable income. Enter take-home amounts. Recorded cash flow and the monthly plan are separate estimates. Deficits can produce negative percentages. |
| Investments | [FINRA](https://syndication.finra.org/content/key-concepts-return-and-rate-return) includes income in total return. The app tracks changes in value only, so it labels the percentage as price change. CAGR for a total loss is −100%. No percentage is assigned to zero cost. |
| Projections | The simulator and goal planner use monthly compounding and beginning-of-month deposits, equivalent to [FV](https://support.microsoft.com/en-us/excel/functions/fv-function) and [PMT](https://support.microsoft.com/en-us/excel/functions/pmt-function) with payment type 1. Existing goal savings stay in cash. [SEBI](https://investor.sebi.gov.in/calculators/sip_calculator.html) explains the limits of these illustrations. |
| Loan helpers | Monthly EMI uses end-of-month payments, equivalent to PMT type 0. [DTI](https://www.consumerfinance.gov/ask-cfpb/what-is-a-debt-to-income-ratio-en-1791/) requires monthly debt payments and gross monthly income. The dashboard does not infer DTI from outstanding balances. |
| Currency | [Federal Reserve DEXINUS](https://fred.stlouisfed.org/series/DEXINUS) was ₹92.84 per USD on 24 December 2026. This fixed reference changes the USD display of existing records. The original INR amounts remain unchanged. |

## Ethics and launch decisions

- Removed the unsupported health grade and risk quiz. Existing answers have not been deleted. Decide retention, deletion and user support procedures before public rollout.
- Signed-in adults can approve individual general questions. No automatic financial snapshot or conversation history goes to Gemini. The app blocks common identifiers, but users can still type sensitive information. Provider policies apply. Verify [Google's age, region and billing conditions](https://ai.google.dev/gemini-api/terms) for the intended audience.
- Dashboard lookups, hypothetical scenarios and AI explanations have separate labels. Generated explanations and external news articles are not independently fact-checked. The review covers app code, copy and calculation assumptions. It does not certify legal compliance or investment suitability.
