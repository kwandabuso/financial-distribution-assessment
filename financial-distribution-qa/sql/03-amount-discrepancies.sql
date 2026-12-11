<--Identify any clients whose distributed amount differs from their calculated source amount by more than $0.01.-->

SELECT
    s.client_id,
    s.period,
    ROUND(s.source_amount * (1 - s.fee_pct), 2)
        AS expected_amount,
    d.distributed_amount
FROM SourceCalculations s
JOIN Distributions d
    ON s.client_id = d.client_id
    AND s.period = d.period
WHERE ABS(
    ROUND(
        d.distributed_amount -
        ROUND(s.source_amount * (1 - s.fee_pct), 2),
        2
    )
) > 0.01;
