# Draft bug report — batch skips client with missing fee percentage

**Title:** Distribution batch skips C0453 after arithmetic exception in fee calculation.

**Evidence:** Supplied assessment log, 2026-06-14 02:14:22: `ArithmeticException: / by zero`, `FeeCalculator.applyFee(FeeCalculator.java:87)`, `DistributionProcessor.process(DistributionProcessor.java:142)`, and warning `Client C0453 has fee_pct=NULL for period 2026-06`. Batch reports 4,811 successful and one failed out of 4,812.

**Reproduction context (proposed, not executed):** In a test environment, create an eligible source calculation with a NULL fee for period 2026-06 and execute the batch. Inspect logs, distribution records and retry behavior.

**Actual:** According to the supplied log, client C0453 was skipped and the batch continued.

**Expected:** Validate the missing fee explicitly, prevent an incorrect payment, record an actionable failure and allow controlled remediation according to the agreed fee policy. Do not silently default a missing fee to zero without business approval.

**Suspected root cause:** Missing fee data may enter an arithmetic path with a zero divisor. Confirm the actual divisor and null handling at line 87 with the developer; the log does not prove the implementation details.

**Business impact:** An eligible client may not receive the expected distribution, requiring reconciliation and remediation. Proposed high severity, subject to confirmation.

**Verification:** Draft based on the assessment log text only; original database and error_log.txt are not available in this project. Reproduce and confirm before submission.
