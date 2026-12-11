<!-- Identify clients that appear in the distribution output but have no corresponding approved transaction record. -->

SELECT c.client_name, d.client_id, d.distribution_id, d.period, d.distributed_amount
FROM Distributions d
LEFT JOIN Clients c ON c.client_id = d.client_id
LEFT JOIN Transactions t
    ON t.distribution_id = d.distribution_id
    AND t.client_id = d.client_id
    AND t.status = 'APPROVED'
WHERE t.transaction_id IS NULL
ORDER BY d.period, d.client_id;
