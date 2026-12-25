# Review: one place for the dates

A colleague in a shop that hires out tools asks for your review. The tests are green. The whole
change is in `change.diff`, with the line numbers of the new files.

> **One place for the dates**
>
> Three programs had their own little functions for days, and next year a second branch will need
> them too. They have moved to `dates/`. `daysBetween` takes the later day first now, so it
> reads like a subtraction. There is also a text for the sign at the door. Otherwise
> nothing changes for anybody.

These are the three programs. Each one loads its own file first, and what that file imports:

- `fees.ts` runs on twelve tablets at the tills. A tablet gets the code and no other files.
- `reminders.ts` runs on the server, every morning at six.
- `website.ts` runs on the server too.

The office keeps `holidays.json` on the server. All dates are midnight in UTC.

The change leaves the test file as it is:

```ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { lateFeeCents } from "./fees.ts";
import { reminder } from "./reminders.ts";
import { whenBack } from "./website.ts";

const day = (text: string): Date => new Date(`${text}T00:00:00Z`);

test("three days late is three times the fee", () => {
	assert.equal(lateFeeCents(day("2026-12-01"), day("2026-12-04")), 1350);
	assert.equal(lateFeeCents(day("2026-12-04"), day("2026-12-01")), 0);
});

test("a reminder names a day on which the shop is open", () => {
	assert.equal(reminder("drill", day("2026-12-25")), "Please bring the drill back to Harbour Street on 2026-12-27");
});

test("the website says when a tool comes back", () => {
	assert.equal(whenBack("ladder", day("2026-12-02"), day("2026-12-02")), "The ladder comes back today");
});
```

Comment on what you would want changed before this is merged. A good review finds the
problems and leaves the rest alone: some lines look odd and are fine, and some could be
nicer but are not worth your colleague's time. The runner counts what you find and also
your false alarms.

Write one comment per line, as `file:line` and a sentence that says what goes wrong for
whom, for example `tickets.ts:12 two buyers can get the last seat`. Then write yes under
the last heading.

## Your comments

dates/open.ts:8 the tablets have no holidays.json, so the fees stop at the import, before anybody uses them
dates/open.ts:9 the reminders load branch.ts first, and then branch does not exist yet when this line runs
website.ts:4 still the old order, so every tool "comes back today"

## Next time

## Ready? Write yes below once your answers are final.

yes
