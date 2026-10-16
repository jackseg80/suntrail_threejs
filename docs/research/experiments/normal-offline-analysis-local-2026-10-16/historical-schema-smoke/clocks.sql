SELECT snapshot_id,ts,clock_id,clock_name,clock_value FROM clock_snapshot WHERE clock_id IN (3,6) OR clock_name='BOOTTIME' ORDER BY snapshot_id,clock_id LIMIT 1025
