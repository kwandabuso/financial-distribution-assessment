# Task 1 — Bulk Distribution Validation

## Design and assumptions
Reconcile the union of client IDs, retaining all source and output rows and their CSV line numbers. Recalculate net = gross × (1 − fee fraction), then round the final result to cents, half away from zero (assumption; confirm rounding policy). The input fee 0.02 means 2%. BigInt integer cents and rational fee arithmetic avoid binary floating-point errors in validation. Supplied expected amounts are separately checked against the recalculation; actual output is compared against supplied expected amounts. A one-cent mismatch is flagged, not tolerated. For a missing/unexpected record, treat the absent side as zero only when calculating aggregate reconciliation differences, and retain a blank in the evidence. Duplicate output is counted once per affected client/type; its total is reconciled without also classifying the same excess as a separate amount mismatch. Independently meaningful findings may coexist. Malformed monetary values or unsupported CSV syntax abort the run rather than silently dropping records. Status other than COMPLETED is flagged for review, not assumed to be a defect. Negative balances are compared against supplied expected values pending confirmation of business policy.

## Findings
All 12 source expected amounts match independent calculation. Five findings affect five of 13 unique client IDs: C002 one-cent shortfall (possible rounding, not confirmed); C005 missing; C007 duplicate (two output rows); C011 negative expected amount zeroed; C013 unexpected output. Eight clients have no detected issues. These are output anomalies, not confirmed executed payments. Net difference +41,675.99; absolute client-level difference 47,556.01. See reports for record references.

## Scaling and trade-offs
Maps preserve duplicates and allow expected O(n+m) reconciliation time and O(n+m) memory, suitable for thousands of clients. For larger runs use a mature streaming CSV parser supporting quotes, staged database tables and indexed joins grouped by batch/client ID; reconcile record counts and amounts, maintain immutable input hashes and run identifiers, and block release on unexplained discrepancies. This version intentionally supports the supplied simple CSV format only; invalid rows abort and need investigation. JavaScript Number conversion is only for report presentation; use decimal strings for very large production totals. For production, validate schema, currency, fee policy, identity and allowed status transitions with business owners.

## AI use and verification
ChatGPT assisted with design, code, unit tests and report generation. The generated script was run against copies of the original CSVs and six automated test groups passed. The five findings were compared with the assessment tables. The candidate should independently review, rerun and explain the code and assumptions before submission.
## Task 3 — Automated Regression Coverage (Cucumber + Playwright)

### SUT and testing approach

I simulated the client distribution status-check flow using a local Node.js HTTP service and fixed JSON records. I used Cucumber.js to express five acceptance scenarios in Gherkin and Playwright's `APIRequestContext` in reusable JavaScript step definitions. The test runner starts the mock on an ephemeral loopback port, executes Cucumber, and closes the mock; no real distribution system or database is contacted.

Three separate Scenario Outline examples validate COMPLETED (C102, 2026-06, 4606.24), PENDING (C113, 2026-04, 3234) and FAILED (C120, 2026-06, 0). Two negative scenarios check an unknown client (404) and a missing period (400). Every success case verifies the entire JSON contract: client ID, period, business status and amount, as well as HTTP 200. Negative cases assert exact error structures.

### Two-day release window — risk-based regression strategy

**Automate first:** High-risk client/period identification, the COMPLETED amount and status, FAILED outcome, PENDING visibility, and required input handling. Misrouting a client's distribution or displaying an incorrect amount could cause financial or customer-service harm. The five quick deterministic API scenarios provide a reliable smoke/regression safety net that can run on each change.

**Targeted manual testing when a real environment is available:** Check a representative completed distribution from source calculation through transaction and settlement; verify that a failed job is visible and cannot be incorrectly reported as paid; investigate duplicate distribution attempts; review a few client-period records for business-approved status transitions; reconcile cent-level amounts. Log any payment mismatch for release risk assessment and decision with engineering/product stakeholders.

**Deliberately not covered in this two-day window:** Exhaustive malformed query combinations, authentication/authorization, load and concurrency, downstream provider behavior, fault injection, cross-browser/UI styling, and reconciliation of real transactions. These remain genuine risks requiring integration, operational and security coverage in a representative environment. The five mock tests cannot prove the real financial process is correct.

**Why Cucumber:** Gherkin makes the selected business-critical behavior legible to product and manual QA colleagues; Scenario Outline avoids duplicated step implementations; tags `@smoke`, `@negative` and `@regression` allow targeted execution; scenario-scoped Playwright request contexts prevent state coupling. The HTML/JSON reports are suitable for future CI evidence, although CI configuration is outside this assessment.

### Assumptions, constraints and trade-offs

- The endpoint and error messages are a **proposed simulated contract**; the assessment provides no production API specification.
- A PENDING amount of 3234 is a deterministic sample value, not necessarily cash already paid. Production semantics must be confirmed with the business owner.
- Node built-in HTTP avoids an Express dependency; Node 22+, Playwright and Cucumber npm packages are required for tests.
- Money is compared to the explicit mock fixture exactly. In a production distribution calculation/reconciliation system I would use decimal-safe representations to avoid binary floating-point rounding issues.
- Mock fixtures are independent from the assessment's supplied original CSVs and seeded database; those source artifacts remain untouched.
- Additional negative cases (known client in another period, malformed YYYY-MM, duplicate query parameters) are intentionally deferred in favor of the requested five-scenario scope.

### AI usage and verification

ChatGPT assisted with test architecture, Gherkin scenarios, JavaScript step definitions, setup runner and documentation. The candidate should review and understand every step and assertion and run `npm test` locally. Record the actual Cucumber results (date, environment, passed/failed count) after execution; don't claim passing tool tests without executing them. A local mock API smoke check alone is not equivalent to running Cucumber.

## Integrated framework verification
Both supplied projects were merged under one root package configuration. Python reporting was replaced with an ExcelJS generator; the original workbook is retained as a snapshot. On Node 22.16.0, Task 1 reconciliation reproduced five findings and all six unit tests passed. The two CSV copies were verified byte-for-byte against the original uploads. Five direct HTTP checks against the local Task 3 mock passed using Node fetch (not Cucumber). npm registry DNS access was unavailable, so the ExcelJS generation and Cucumber/Playwright suite could not be executed in this environment. The dependency lockfile is not included; generate it by running npm install and commit it. The mock service and five original Gherkin scenarios were retained; paths and configuration were adjusted for root execution. Task 2 remains outside this merge pending its files. In production, use exact cent strings for very large reporting values.

## Refactor v1.1 — design and verification
Separated ingestion, calculation, classification, reconciliation, reporting and orchestration. API steps delegate requests to DistributionClient; each scenario owns its World and request context. Central configuration holds paths, mock host and timeout. Existing npm commands and five Gherkin scenarios remain unchanged. The monetary reporting conversion now rejects values that cannot safely round-trip to cents rather than silently losing precision. Three additional unit tests cover CSV contracts and request delegation.

Task 2 draft SQL and bug report are now included. Query 03 interprets the source as net after fees, assumes decimal fee fractions and rounds per source calculation; separately aggregated tables avoid join multiplication. NULL inputs and unmatched records are outside that amount-comparison query and need separate review. Confirm assumptions against the actual seeded database. The log-based bug report distinguishes observed evidence from a suspected root cause. Original database and log are not present.

Refactor verification: nine Node unit tests, five direct mock HTTP checks, identical reconciliation JSON against the preceding version, unchanged original CSVs and feature/fixture files. npm registry DNS failure still blocks full Cucumber and ExcelJS execution and lockfile generation. Existing XLSX remains a snapshot. Candidate must run npm install, npm run task1 and npm test locally before submission.

## AI Usage and Verification

I used ChatGPT as a supporting tool during the completion of this assessment.

AI assistance was used for requirements analysis, identifying potential edge cases, reviewing SQL queries, developing and refactoring JavaScript code, structuring the automation framework, and improving technical documentation.

To verify the generated output, I reviewed the implementation against the assessment requirements, examined the financial calculation logic, independently established expected results from the supplied datasets, and used automated tests to verify the behaviour of the reconciliation engine.

I also reviewed the SQL join conditions and potential false-positive scenarios, considered financial rounding behaviour, and documented assumptions where business requirements were not explicitly defined.

AI was used to support productivity and technical analysis, rather than replace critical thinking, verification and engineering judgement.

The limitations of the mocked environment and any outstanding execution verification are documented separately.