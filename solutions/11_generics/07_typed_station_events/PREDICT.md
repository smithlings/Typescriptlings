# Predict before you run

Read emitter.ts, then write your answer under each question and save. The
runner does not run the tests until every question has an answer. It keeps
your first answers, so you can compare them with what the tests show.

## A variable `name` can hold any name of `Station`. Should `board.emit(name, { train: "RE 5" })` compile? Give an example that decides it.

No. The name can be "delayed", and then the display looks for minutes that are not there. The
payload fits only one of the events. After `if (name === "cancelled")` it is fine,
because then the compiler knows which event it is.

## Is such a type worth it? Say what `emit(name: string, payload: unknown)` would cost here, and when you would choose it.

Here it is. Many parts of the program send events, and other parts show them. With the plain
version a typo such as "canceled" reaches no listener, and nobody gets an error. Every listener
would also have to check its payload.

We would choose the plain version for two events in one file, or write two
functions, `delayed(train, minutes)` and `cancelled(train)`. They need no type tricks at all.
And when events come from another program, no type helps, and the payload has to be checked.

## A colleague writes `board.emit("canceled", ...)` with one l. What does the message of your type say to her?

With a union of pairs she reads that `["canceled", { train: string }]` is not assignable to
`Pair<Station>`, and then that "canceled" is not the name of some other event, such as "delayed".
A generic emit() with `keyof` is much clearer: "canceled" is not assignable to `keyof Station`.
But `emit<Name extends keyof Events>(name: Name, payload: Events[Name])` has the hole
with the variable. This version has the clear message and no hole:

```ts
/** A payload that fits every event Name can stand for. */
type Fits<Events, Name extends keyof Events> = {
	[Key in Name]: (payload: Events[Key]) => void;
}[Name] extends (payload: infer All) => void
	? All
	: never;

emit<Name extends keyof Events>(name: Name, payload: Fits<Events, Name>): void
```

`infer` is not needed to pass. This version is harder to read inside, and easier to use. If the names are always
written in the code, and never in a variable, take the short generic version.

## Ready? Write yes below once your answers are final.

yes
