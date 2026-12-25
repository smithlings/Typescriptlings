# GET /v1/parcels/80012

```json
{
	"tracking_no": 80012,
	"status": "OUT_FOR_DELIVERY",
	"eta": "2026-03-04T10:00:00Z",
	"weight_g": "1250",
	"recipient": { "name": "Ines Moreau", "phone": null },
	"events": [{ "at": "2026-03-02T18:20:00Z", "place": "Lyon" }, { "at": "2026-03-03T05:05:00Z", "place": "Basel" }]
}
```

| Field             | What it holds                                                                   |
| ----------------- | ------------------------------------------------------------------------------- |
| `tracking_no`     | a whole number                                                                  |
| `status`          | `IN_TRANSIT`, `OUT_FOR_DELIVERY` or `DELIVERED`. We add more from time to time  |
| `eta`             | when we expect to deliver, or `null` while we do not know                       |
| `weight_g`        | the weight in whole grams, as text made of digits                               |
| `recipient.name`  | text                                                                            |
| `recipient.phone` | text, or `null`. Older parcels do not have this field at all                    |
| `events`          | one entry with a time and a place for each scan. A new parcel has an empty list |

Every time looks like `2026-03-02T18:20:00Z`: a date, a `T`, hours, minutes and seconds, and a
`Z` for UTC.
