The school joins a group of forty, and collecting the marks takes four minutes. Two servers
behind one address share the requests, and the proxy in front of them cuts a connection that
is silent for one minute.

- The click gets its answer at once: 202, with a `Location` where the file will be.
- The question for the file can reach the other server. `School` has something new for that:
  `shared`, a small store that both servers can read and write.
- An error still reaches the office and the log.
