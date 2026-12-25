# Log of the cinema's server, 6 to 10 March

The times are UTC, as the server writes them. Berlin is one hour ahead on these days. The screen asks for
its lines once a minute, and only some of the answers are listed here.

```text
Fri 06 Mar 15:02:11  version 41 installed (new photo for the bar), program started
Fri 06 Mar 15:03:00  GET /board  200  3 lines  "17:00 The Lighthouse, 80 seats left" ...
Fri 06 Mar 22:59:00  GET /board  200  3 lines  "17:00 The Lighthouse, 11 seats left" ...
Fri 06 Mar 23:01:00  GET /board  200  3 lines  "17:00 The Lighthouse, 11 seats left" ...
Sat 07 Mar 09:00:00  GET /board  200  3 lines  "17:00 The Lighthouse, 11 seats left" ...
Sat 07 Mar 09:00:41  sell showing 3, 4 seats   200
Sun 08 Mar 09:00:00  GET /board  200  3 lines  "17:00 The Lighthouse, 11 seats left" ...
Mon 09 Mar 12:20:37  version 42 installed (prices for groups), program started
Mon 09 Mar 12:21:00  GET /board  200  2 lines  "20:15 Harbour, 80 seats left"
Tue 10 Mar 09:00:00  GET /board  200  2 lines  "20:15 Harbour, 23 seats left"
```

More about these days:

- On Saturday at 9:20 a developer started the program on a laptop and saw "14:30 Snow Fox".
- The clock of the server is right to the millisecond.
- There is no cache between the screen and the program. The screen shows what it gets.
