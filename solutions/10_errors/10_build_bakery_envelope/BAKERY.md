# Answers of the bakery

Every answer is an object with these three fields, whatever was asked:

| Field   | What it is                                                                                  |
| ------- | ------------------------------------------------------------------------------------------- |
| `data`  | What you asked for, or `null` if there is an error                                          |
| `error` | `{ "code": "SOLD_OUT", "message": "No rye bread today" }`, or `null`. Both fields are texts |
| `meta`  | `{ "request_id": "req_81" }`. The id is a text that is never empty                          |

One of `data` and `error` is `null`, and never both.

How many rolls are left:

```json
{ "data": 0, "error": null, "meta": { "request_id": "req_81" } }
```

An order that did not work, also with status 200:

```json
{ "data": null, "error": { "code": "SOLD_OUT", "message": "No rye bread today" }, "meta": { "request_id": "req_82" } }
```

New fields may be added at any time. Ignore the ones you do not know.
