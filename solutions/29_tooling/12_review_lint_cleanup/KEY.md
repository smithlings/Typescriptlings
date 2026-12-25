# Key

## desk.ts:5

kind: problem
also: 6
cue: zero-or-absent
`== null` is true for null and for undefined, `=== null` only for null. `store.ts` says that
bookings from before 2024 have no `pitch` at all. They now get past this line, and the label at the
gate says "Lindt, pitch undefined".

The compiler has no objection, because a template takes anything. The test has a guest with null and
none without the field. Of all uses of `==` this is the one that many teams allow on purpose, as in
03_team_lint. If yours does not, the long form asks for both: `booking.pitch === null ||
booking.pitch === undefined`.

## desk.ts:22

kind: problem
also: 21, 23
cue: swallowed-error
Without `await` the function returns the promise and leaves the `try` at once. When `save` rejects a
moment later, nobody is left in there to catch it. A guest whose pitch has just been taken used to
read that. Now the error goes on to the server and becomes a 500.

Right after `return`, an `await` changes nothing in most places. In a `try` it is the difference
between catching and not catching. ESLint's own rule `no-return-await` knows that and leaves a `try`
alone, so no message asked for this change. Your colleague saw the same two words in both functions.
All tests book a free pitch, so they stay green.

## desk.ts:1

kind: problem
also: 2
cue: repeated-effect
The line that is gone was `export { PREFIX } from "./invoices.ts"`. Nobody takes `PREFIX` from this
file, so the linter was right about the name. But the line did a second thing: it ran `invoices.ts`,
and that file signs up the page `/invoice`. No other file imports it. Every invoice is a 404 from
now on.

If a module is only there for what it does, say so: `import "./invoices.ts";`. No linter calls that
unused. Better still, let the file export a function, and call it in `openDesk`. In a list of small
tidy changes a removed line is easy to skip, so ask what else each removed line did.

## desk.ts:15

kind: fine
cue: floating-promise
The same change as in the handler, and here it is right. There is no `try` and no `finally` around
it, so whoever calls `load` gets the same booking or the same error as before, only without a
detour.

What you lose is one line in a stack trace. If somebody puts a `try` around this line one day, the
`await` has to come back. Do not ask for it before that. A review that wants every `return` to be
the same makes the same mistake as the pull request.

## labels.ts:12

kind: fine
cue: sequential-awaits
A switched-off rule looks like a warning swept under the carpet, and an `await` in a loop is often
slow for no reason. Here the reason is in the comment, and it is true: the interface says that the
printer rejects a second label while one is printing.

With `Promise.all` most labels would never come out. This is how a comment of this kind should look:
one line, one rule, and a reason that you can check. Without the reason you would have to ask.

## desk.ts:10

kind: style
A name that is returned in the next line is a matter of taste. The change from `let` to `const` is
right, and the rest of the function was like that before.
