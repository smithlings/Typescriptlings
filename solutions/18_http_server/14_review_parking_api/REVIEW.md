# Review: the car park

A colleague asks for your review of a change to the API of a car park. The tests are green. The whole
change is in `change.diff`, with the line numbers of the new files.

> **Levels, and cancelling at the desk**
>
> - `/spaces` takes a level now. On the website there is a small form for it:
>
>   ```html
>   <form action="/spaces"><select name="level">
>     <option value="">All levels</option>
>     <option value="0">Ground floor</option>
>     <option value="1">Level 1</option>
>     <option value="2">Level 2</option>
>   </select></form>
>   ```
>
>   The site of the shopping centre next door wants to show our free spaces too. Its script
>   runs in the visitor's browser, so `/spaces` can be read from there.
> - The staff can cancel a booking on the tablets of the three desks. The tablets send the staff key, as
>   they do when they read a booking. On a bad connection a tablet sends the same request again.
> - When something breaks, the answer says what it was. That saves the desk a call to us.

Two names from the code: `bearerAuth` is a middleware from Hono that answers 401 when the key is
missing or wrong. The header `Access-Control-Allow-Origin` says which other sites may read an answer
with a script in the browser, and `*` stands for all of them.

Comment on what you would want changed before this is merged. A good review finds the
problems and leaves the rest alone: some lines look odd and are fine, and some could be
nicer but are not worth your colleague's time. The runner counts what you find and also
your false alarms.

Write one comment per line, as `file:line` and a sentence that says what goes wrong for
whom, for example `tickets.ts:12 two buyers can get the last seat`. Then write yes under
the last heading.

## Your comments

app.ts:26 this route stands above the key check, so anybody can delete the booking of a guest
app.ts:18 "All levels" sends an empty text, Number makes 0 of it, and the visitor sees the ground floor only
app.ts:12 the message of any error goes to every visitor, with the paths on our server
store.ts:36 two desks that cancel at the same time both read the old file, and one of the bookings comes back

## Next time

## Ready? Write yes below once your answers are final.

yes
