<--Calculate the total distributed amount per month for the period covered by the data.-->
SELECT period, COUNT(*) AS distribution_count,
       ROUND(SUM(distributed_amount), 2) AS total_distributed
FROM Distributions
GROUP BY period
ORDER BY period;
