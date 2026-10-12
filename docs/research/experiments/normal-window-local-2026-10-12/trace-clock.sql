-- Capture/export only in a separately authorized native run.
SELECT snapshot_id,ts,clock_id,clock_name,clock_value
FROM clock_snapshot WHERE clock_id IN (3,6) ORDER BY ts,clock_id;
