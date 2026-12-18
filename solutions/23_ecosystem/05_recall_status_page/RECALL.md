12_promises/03_all_settled

A status page exists to say which part is down, so each check's result is
useful on its own. Promise.all turned the first failed check into a thrown
error, and Hono turned that into a bare 500. Settling every check and
reading each outcome gives the report and lets the code pick 200 or 503.
