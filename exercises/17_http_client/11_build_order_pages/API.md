# Orders

`GET /orders?since=2026-11-28` answers with a page of orders, oldest first:

```json
{
	"items": [
		{
			"id": 40213,
			"buyer": { "name": "Ines Roth", "email": null },
			"total_cents": 4850,
			"placed_at": "2026-11-28T09:14:00Z",
			"gift_note": "Not before Friday, please"
		},
		{
			"id": 40215,
			"buyer": { "name": "Café Lumen", "email": "post@lumen.example" },
			"total_cents": 12000,
			"placed_at": "2026-11-28T09:20:31Z"
		}
	],
	"next_cursor": "MjAy+Ni0x/MQ=="
}
```

For the next page, send the same request with `cursor` added, and `next_cursor` as its value.
Send `since` with every page.

- `next_cursor` is `null` on the last page, and only there.
- The text of a cursor has no meaning for you, and it can hold any character.
- We cut the pages first and take out cancelled orders after that. A page can be shorter than
  the others.
- Each order comes once, also when new ones are placed while you are still reading.
- `id` is a number, `total_cents` is a whole number of cents, and `placed_at` is a text.
- We add fields from time to time, so leave alone what you do not know.
