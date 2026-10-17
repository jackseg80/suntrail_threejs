SELECT (SELECT count(*) FROM sched) AS sched_rows,(SELECT count(*) FROM thread_state) AS thread_state_rows,(SELECT count(*) FROM ftrace_event) AS ftrace_rows
