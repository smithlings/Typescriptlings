# Log of the shop server, 14 November

Lines about other articles are left out. The time at the start of a line is when it was
written.

```text
11:59:58.204  GET  /articles/oak-sofa         cache: not known, reading
11:59:59.117  GET  /articles/oak-sofa         cache: not known, reading
12:00:01.350  PUT  /admin/articles/oak-sofa   799.00 euros
12:00:01.392  PUT  /admin/articles/oak-sofa   stored, cache: forgotten, 204
12:00:02.340  GET  /articles/oak-sofa         cache: not known, reading
12:00:02.406  GET  /articles/oak-sofa         200, 66 ms
12:00:02.871  GET  /articles/oak-sofa         200, 4,667 ms
12:00:03.020  GET  /articles/oak-sofa         200, 3,903 ms
12:00:09.415  GET  /articles/oak-sofa         cache: known, 200, 0 ms
12:58:40.733  GET  /articles/oak-sofa         cache: known, 200, 0 ms
```

From the other logs of that day:

- The daily import of the supplier's prices ran from 11:59:57 to 12:00:02. It read 3,112
  prices and wrote 40 of them. It ended without an error.
- The database was backed up at 3:00. Nobody else worked on the prices.
