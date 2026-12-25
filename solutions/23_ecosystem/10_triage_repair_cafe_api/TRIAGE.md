# Triage: what the document promises

Ten pieces of code from the programs of some repair cafes, which work together through an API with
an OpenAPI document. For each one decide:

- **fine**: it does what the text above it promises,
- **broken**: it does not, in a situation that will come up,
- **depends**: a fact that is not given here decides it. Name that fact.

Some of these are fine, and some of the fine ones look wrong. Give yourself about a minute each and
do not run the code. Write the verdict, then why, then how sure you are, from 50% (a coin toss) to
100%. The percent sign locks your answer, and the runner explains that case before you go on to the
next.

## 1. The test of the document

One cafe types its OpenAPI document by hand. A test calls `undescribed` with all routes of the
server and the paths of the document, and fails if the result is not empty. It runs before every
release. The promise to the other cafes: as long as this test is green, a program written by the
document works. The rules for the bodies change about once a month.

```ts
interface Route {
	method: string;
	path: string;
	/** The JSON Schema that the server checks the body with. */
	body: object;
}
type Paths = Record<string, Record<string, { body: object }>>;

function undescribed(routes: Route[], paths: Paths): string[] {
	const missing = routes.filter(({ method, path }) => !paths[path]?.[method]);
	return missing.map(({ method, path }) => `${method} ${path}`);
}
```

Verdict: broken
Why: it only looks whether the route is there, not what the document says about it
Sure: 85%

## 2. Typed in a meeting

People from three cafes typed this document together, before there was a server. When they agree on
another number or another field, they change it here, and the document is sent to everybody. The
server has to follow the new rule after its next start, without a change to the rest of its code.
The document is shortened: `body` stands for `requestBody` and what is in it.

```ts
import Schema from "typebox/schema";

const document = {
	openapi: "3.1.0",
	paths: {
		"/signups": {
			post: { body: { type: "object", required: ["item"], properties: { item: { type: "string", maxLength: 40 } } } },
		},
	},
} as const;

const validator = Schema.Compile(document.paths["/signups"].post.body);

function signUp(body: unknown): number {
	return validator.Check(body) ? 201 : 400;
}
```

Verdict: fine
Why: the server takes its rule out of the document, so there is only one
Sure: 70%

## 3. A workbench for two hours

Helpers book a workbench in an app. The app reads the printed schema when it starts, and checks
every booking with it before it sends it. For a booking that does not fit, it marks the wrong field.
For a 400 it can only say "something went wrong", so the promise is: what fits the printed schema
never gets a 400. About once a week somebody mixes up the two hours.

```ts
import Type from "typebox";
import Schema from "typebox/schema";

const hour = Type.Integer({ minimum: 9, maximum: 18 });
const Booking = Type.Object({ from: hour, until: hour });
const validator = Schema.Compile(Booking);

function book(body: unknown): { status: number; text: string } {
	if (!validator.Check(body)) return { status: 400, text: "not a booking" };
	if (body.until <= body.from) return { status: 400, text: "until has to be after from" };
	return { status: 201, text: "booked" };
}

function printed(): string {
	return JSON.stringify(Booking);
}
```

Verdict: broken
Why: the rule about both hours is only in the function, so the printed schema allows 14 to 12
Sure: 80%

## 4. Nobody has the toaster yet

The website shows each repair and who does it. A new repair has no helper at first, and then
`helper` is undefined. The app of another cafe is not written in TypeScript. It reads the body and
refuses every answer that does not fit the printed `Answer`: `helper` may be missing there, and if
it is there, it has to be a text.

```ts
import Type from "typebox";

const Answer = Type.Object({ item: Type.String(), helper: Type.Optional(Type.String()) });

interface Repair {
	item: string;
	helper: string | undefined;
}

function answer({ item, helper }: Repair): Response {
	return Response.json({ item, helper });
}
```

Verdict: fine
Why: undefined does not get into the JSON, so the field is just missing
Sure: 70%

## 5. Spare parts

A cafe sells spare parts, and its server sends the price list. The app of another cafe has its types
from the generated document, which says exactly what `Part` says. Both programs are tested, and the
server sends the right numbers. The app has to show what a part really costs.

```ts
import Type from "typebox";

const Part = Type.Object({ name: Type.String(), price: Type.Integer({ minimum: 1 }) });
type Part = Type.Static<typeof Part>;

/** A line in the app of the other cafe. */
function line(part: Part): string {
	return `${part.name}: ${part.price} euros`;
}
```

Verdict: depends
Why: whether price is in euros or in cents
Sure: 80%

## 6. Call me back

From today on, a signup needs a phone number. The server makes its document from this schema, so
both have the new rule in the same minute. Three other cafes have programs that send signups to this
server, with an item and nothing else. A volunteer updates these programs once or twice a year.
Signups from there have to arrive all the time.

```ts
import Type from "typebox";
import Schema from "typebox/schema";

const Signup = Type.Object({
	item: Type.String({ minLength: 1 }),
	phone: Type.String({ pattern: "^[0-9]{6,15}$" }),
});
const validator = Schema.Compile(Signup);

function signUp(body: unknown): number {
	return validator.Check(body) ? 201 : 400;
}
```

Verdict: broken
Why: the other programs send no phone until somebody updates them
Sure: 85%

## 7. How long it took

The answer for a repair has a new field, `minutes`, and the generated document shows it. The program
of another cafe knows nothing of it. It checks each answer with a schema that its author wrote last
year, when an answer had `item` and `done`, and shows an error page for what its schema refuses. We
have not seen that schema. The program has to go on showing the repairs, with or without the
minutes.

```ts
import Type from "typebox";

const Repair = Type.Object({
	item: Type.String(),
	done: Type.Boolean(),
	minutes: Type.Integer({ minimum: 0 }),
});

function answer(repair: Type.Static<typeof Repair>): Response {
	return Response.json(repair);
}
```

Verdict: depends
Why: whether the schema of the other program forbids keys that it does not know
Sure: 70%

## 8. The list on the door

Everybody may read the waiting list on the website. The rows of the database also have a phone
number, which only the helpers may see. `Entry` is the schema of the answer in the generated
document, and the function has its return type from it. The document says that an entry has an item
and a place, and no visitor may get more than that.

```ts
import Type from "typebox";

const Entry = Type.Object({ item: Type.String(), place: Type.Integer() });
type Entry = Type.Static<typeof Entry>;

interface Row {
	item: string;
	place: number;
	phone: string;
}

function waitingList(rows: Row[]): Entry[] {
	return rows;
}

function answer(rows: Row[]): Response {
	return Response.json(waitingList(rows));
}
```

Verdict: broken
Why: the return type takes nothing out, so the phone numbers are sent too
Sure: 80%

## 9. A class comes to visit

Schools can book a visit, and send the day as a text such as "2026-03-14". A day that is not in the
calendar, such as the 30th of February, has to get a 400 from this server. Nobody has added formats
to TypeBox in this program.

```ts
import Type from "typebox";
import Schema from "typebox/schema";

const Visit = Type.Object({ school: Type.String({ minLength: 1 }), day: Type.String({ format: "date" }) });
const validator = Schema.Compile(Visit);

function visit(body: unknown): number {
	return validator.Check(body) ? 201 : 400;
}
```

Verdict: fine
Why: date is one of the formats that TypeBox knows, and it knows the calendar
Sure: 65%

## 10. Bad reception in the hall

This is in the program of another cafe. `Signup` is generated from the document, which describes the
body of `post /signups` and the answer, the place in the queue. The server puts every body that it
accepts at the end of its list. `send` throws if no answer arrives. That happens a few times a day,
and half of the time the server had done its work already. Each broken thing has to be in the list
once.

```ts
interface Signup {
	item: string;
}

async function signUp(signup: Signup, send: (body: Signup) => Promise<number>): Promise<number> {
	for (let attempt = 1; ; attempt++) {
		try {
			return await send(signup);
		} catch (error) {
			if (attempt === 3) throw error;
		}
	}
}
```

Verdict: broken
Why: after a lost answer the same thing is signed up a second time
Sure: 85%

## Next time
