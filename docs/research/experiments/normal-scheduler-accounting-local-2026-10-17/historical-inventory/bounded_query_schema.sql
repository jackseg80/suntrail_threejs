SELECT id,utid,ts,dur,cpu FROM sched WHERE utid=1 AND ts<9 AND (dur<0 OR ts+dur>1) ORDER BY ts,id LIMIT 10001
