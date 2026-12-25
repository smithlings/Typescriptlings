# Ticket office

`GET /concerts?page=1` answers with a page of the concerts to come:

```json
{
	"concerts": [
		{ "id": 5120, "title": "Ida Lind", "starts_at": "2026-05-08T18:00:00Z", "price": "38.50", "sales": "OPEN", "venue_id": 12 },
		{ "id": 5133, "title": "Open rehearsal", "starts_at": "2026-05-09T09:30:00Z", "price": "0.00", "sales": "SOLD_OUT", "venue_id": 7 }
	],
	"next_page": 2
}
```

| Field       | What it holds                                                                                     |
| ----------- | ------------------------------------------------------------------------------------------------- |
| `starts_at` | a time in UTC, always written as above                                                            |
| `price`     | euros as a text, never below 0.00, always with two digits after the point. Some concerts are free |
| `sales`     | `OPEN` or `SOLD_OUT`. We add more words from time to time                                         |
| `next_page` | the number of the next page, or `null` on the last one                                            |

`id`, `venue_id` and `next_page` are whole numbers, and `title` is a text. No field is ever left out.

`GET /venues/12` answers with one venue. `seats` is `null` where everybody stands:

```json
{ "venue": { "id": 12, "name": "Old Brewery", "city": "Graz", "seats": 640 } }
```

## Errors

```json
{ "error": { "code": "RATE_LIMITED", "message": "Ask again in a minute" } }
```

- `code` is `RATE_LIMITED`, `NOT_FOUND`, or one of many others that we do not list here.
- The status is 400 or higher. Some of our older servers send the same body with status 200.
- When we repair something, a server in front of ours answers. It sends 502 or 503, and a page of
  HTML for people.

We add fields to our answers from time to time. Ignore the ones you do not know.
