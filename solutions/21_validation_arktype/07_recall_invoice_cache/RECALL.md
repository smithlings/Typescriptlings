08_json/02_dates

The schema turned the webhook's date string into a Date, so the type said
Date everywhere. Writing to the cache turned it back into a string, and
the cast on the way out kept calling it a Date. Running the cached text
through the same schema converts it again and refuses a bad date.
