# What the portal reads

`PUT /bookings` with a JSON body:

```json
{
	"reference": "B-204",
	"guest_name": "Ida Berg",
	"arrival_day": "2026-07-04",
	"nights": 3,
	"price": "248.50",
	"extras": [{ "code": "TENT", "quantity": 2 }],
	"note": "Late, by train"
}
```

- `reference` is your own id of the booking.
- `arrival_day` is the day at the campsite, in Europe/Rome.
- `price` is a text in euros, always with two digits after the point.
- `extras` is a list of all extras of the booking, in any order. It is empty if there are none.
  One with the quantity 0 belongs in it too: the guest took it back, and we show that.
- `note` may be missing. A PUT without `note` keeps the note that we have, and `null` deletes
  it. The empty text is a note without words, and we show it as such.
- We answer 400 to a field that is not in this list.
