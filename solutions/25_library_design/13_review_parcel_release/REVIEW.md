# Review: version 1.4.0 of a parcel library

A colleague asks for your review. The tests are green. The whole change is in `change.diff`,
with the line numbers of the new files.

> **Release 1.4.0**
>
> The library for our parcel service. About 300 web shops use it, all in TypeScript, and
> most of them get every new 1.x version by themselves at night.
>
> New: `deliveredAt`, clearer types and clearer errors. For parcels to another country the
> service wants to know what is inside, so there is a field for it. Parcels inside the country
> go without. Since May the service knows the number of days for every country, so
> `days` always has an answer. No function was removed or renamed, so this is a minor version.

Comment on what you would want changed before this is published as 1.4.0. A good review finds
the problems and leaves the rest alone: some lines look odd and are fine, and some could be
nicer but are not worth your colleague's time. The runner counts what you find and also
your false alarms.

Write one comment per line, as `file:line` and a sentence that says what goes wrong for
whom, for example `tickets.ts:12 two buyers can get the last seat`. Then write yes under
the last heading.

## Your comments

parcels.ts:13 a shop that passes the address as a text, for example from its settings, no longer compiles
parcels.ts:28 every shop that sends a parcel has to add contents before it compiles, also for parcels inside the country
parcels.ts:72 shops that compare the code with "not_found" still compile, and their branch never runs again

## Next time

## Ready? Write yes below once your answers are final.

yes
