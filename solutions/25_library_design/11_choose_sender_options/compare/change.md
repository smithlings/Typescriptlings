Tenants can now configure their webhooks in the dashboard. The dashboard
needs two things from the sender:

- an optional `headers` option, a map of extra HTTP headers sent with every
  delivery, empty by default;
- the resolved settings are saved to a JSON column with `JSON.stringify`,
  and must read back with every field: url, timeoutMs, retries and headers.
