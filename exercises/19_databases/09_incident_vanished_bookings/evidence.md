# INC-2093: what we collected

## The mail server, Tuesday to Thursday

Every mail to a guest was delivered. The office checked six of them against the
list at the reception:

| Reference   | Sent         | Guest     | Pitch | Ordered with it     | In the list |
| ----------- | ------------ | --------- | ----- | ------------------- | ----------- |
| LK-5d0c91aa | Tue 09:14:07 | Okafor    | A2    |                     | yes         |
| LK-e07b3f12 | Tue 11:40:51 | Lindqvist | B1    | 2 firewood, 1 canoe | no          |
| LK-19ac44d0 | Tue 20:02:33 | Moreau    | A1    | 1 firewood          | yes         |
| LK-7c62e8b5 | Wed 08:27:19 | Brandt    | B2    |                     | yes         |
| LK-a3f9d071 | Wed 21:55:02 | Castillo  | A2    | 1 canoe             | no          |
| LK-c81e2b96 | Thu 10:06:45 | Nakamura  | B1    | 1 breakfast         | yes         |

## The database log, the same days

The night shift searched it for lost data and found this, once in every night:

```
Tue 02:00:04  BEGIN IMMEDIATE
Tue 02:00:04  UPDATE pitches ...
Tue 02:00:04  ROLLBACK           price list: there is no pitch B9
```

"So the price import throws changes away! It has done that since the office put
a pitch B9 in the price list, and that was in the week of Whitsun too."

## The office

"Changes since Whitsun: a new price list, the canoes went back to the rental
company, and there is a second person at the reception."
