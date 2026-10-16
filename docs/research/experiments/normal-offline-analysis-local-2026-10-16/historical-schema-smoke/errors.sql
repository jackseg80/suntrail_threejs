SELECT name,idx,value,severity FROM stats WHERE value!=0 AND (severity IN ('error','fatal','data_loss') OR name LIKE '%overrun%' OR name LIKE '%discard%' OR name LIKE '%lost%') LIMIT 20001
