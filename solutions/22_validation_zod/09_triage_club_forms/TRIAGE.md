# Triage: the forms of a sports club

Nine pieces of code from the program of a sports club, all with a schema in zod. For each one
decide:

- **fine**: it does what the text above it promises,
- **broken**: it does not, in a situation that will come up,
- **depends**: a fact that is not given here decides it. Name that fact.

Before you write broken, check that the failure is certain. Either the code fails every
time, or a sentence above it says that the failing case turns up. If you can point to
neither, ask what you would have to know. That is the fact behind "depends".

Some of these are fine, and some of the fine ones look wrong. Give yourself about a
minute each and do not run the code. Write the verdict, then why, then how sure you
are, from 50% (a coin toss) to 100%. The percent sign locks your answer, and the runner
explains that case before you go on to the next.

## 1. Members and those who left

The club's app sends the list of members as JSON. `leftOn` is a day such as "2026-03-31", or null
for somebody who is still a member. The office wants a letter for everybody who has left, and nobody
else may get one.

```ts
import { z } from "zod";

const Member = z.object({
	name: z.string(),
	leftOn: z.coerce.date().optional(),
});

function lettersTo(body: unknown): string[] {
	const members = z.array(Member).parse(body);
	return members.filter((member) => member.leftOn !== undefined).map((member) => member.name);
}
```

Verdict: broken
Why: new Date(null) is a day in 1970, so everybody has left
Sure: 85%

## 2. A change of address

Members change their own address on a page. The body of the request is JSON and anybody can write
what they like into it. The row in the database also has `role`, "member" or "admin", and `save`
writes every field that it is given.

```ts
import { z } from "zod";

const Address = z.object({
	street: z.string().min(1).max(100),
	city: z.string().min(1).max(60),
});

function changeAddress(body: unknown, save: (fields: object) => void): boolean {
	const result = Address.safeParse(body);
	if (result.success) save(result.data);
	return result.success;
}
```

Verdict: fine
Why: result.data only has the fields of the schema, so role is dropped
Sure: 75%

## 3. The old list of members

The club moves to a new program. Its old list has 900 members with an email address each. All of
these addresses get the monthly letter today, and the import has to keep every one of them.
`skipped` goes into a file that nobody reads.

```ts
import { z } from "zod";

const Old = z.object({ name: z.string(), email: z.email() });

function importOld(rows: unknown[]): { members: z.infer<typeof Old>[]; skipped: unknown[] } {
	const members: z.infer<typeof Old>[] = [];
	const skipped: unknown[] = [];
	for (const row of rows) {
		const result = Old.safeParse(row);
		if (result.success) members.push(result.data);
		else skipped.push(row);
	}
	return { members, skipped };
}
```

Verdict: depends
Why: whether the list has addresses that work and that z.email refuses
Sure: 65%

## 4. Points of the week

Members report how many games they won this week, and the page answers "Saved: 3 games won" or, for
anything that is not a whole number from 0 to 20, "Please enter a number from 0 to 20". The app
sends a JSON number.

```ts
import { z } from "zod";

const Won = z.int().min(0).max(20);

function answer(body: unknown): string {
	const won = Won.safeParse(body).data;
	if (!won) return "Please enter a number from 0 to 20";
	return `Saved: ${won} games won`;
}
```

Verdict: broken
Why: 0 wins is a valid answer, and !won throws it out
Sure: 95%

## 5. Hiring the hall

A member hires the hall with a form in the app, which sends JSON. `extras` can be missing. Before
the booking is saved, the program adds "cleaning" to the extras of every booking on a Sunday, which
is day 0 for `getUTCDay()`. One server handles all bookings.

```ts
import { z } from "zod";

const Hire = z.object({
	day: z.iso.date(),
	extras: z.array(z.string()).default([]),
});

function readHire(body: unknown): z.infer<typeof Hire> {
	const hire = Hire.parse(body);
	if (new Date(hire.day).getUTCDay() === 0) hire.extras.push("cleaning");
	return hire;
}
```

Verdict: fine
Why: zod hands out a new empty list each time, I think
Sure: 60%

## 6. No telephone

The app of the club sends a new member as JSON. A person without a telephone leaves the field empty,
and the app sends null for it, as it does for every empty field. Such members are welcome. The page
shows an error if `join` returns false.

```ts
import { z } from "zod";

const NewMember = z.object({
	name: z.string().min(1),
	phone: z.string().min(5).optional(),
});

function join(body: string, add: (member: z.infer<typeof NewMember>) => void): boolean {
	const result = NewMember.safeParse(JSON.parse(body));
	if (result.success) add(result.data);
	return result.success;
}
```

Verdict: broken
Why: optional means the field may be missing, and the app sends null
Sure: 85%

## 7. A secret word

Children sign up for the summer camp, and each chooses a secret word. With it they log in on the
tablets at the camp. Many of them type a space at the end, because the keyboard of the tablet adds
one. `store` keeps what it is given, in a safe form that only allows an exact comparison. The page
for logging in was written by another team.

```ts
import { z } from "zod";

const SignUp = z.object({
	name: z.string().trim().min(1),
	secret: z.string().trim().min(6),
});

function signUp(body: unknown, store: (name: string, secret: string) => void): void {
	const { name, secret } = SignUp.parse(body);
	store(name, secret);
}
```

Verdict: depends
Why: whether the page for logging in cuts the spaces off as well
Sure: 75%

## 8. Who pays in March

The bank program sends one record for each member. `status` is "active" or "paused", and only active
members pay. New words are added now and then; the last one was "honorary", for people who never pay
again. `.catch(x)` in zod means: if the value is refused, take `x`.

```ts
import { z } from "zod";

const Member = z.object({
	name: z.string(),
	status: z.enum(["active", "paused"]).catch("active"),
});

function whoPays(records: unknown[]): string[] {
	const members = z.array(Member).parse(records);
	return members.filter((member) => member.status === "active").map((member) => member.name);
}
```

Verdict: broken
Why: an unknown word becomes active, and an honorary member gets a bill
Sure: 90%

## 9. Prices for the season

The fees of the club are in a file that belongs to the program and is read once, when the program
starts. If something is wrong with it, the program must not start, and whoever started it needs to
see why. The person who starts it reads the terminal.

```ts
import { z } from "zod";

const Fees = z.object({
	adult: z.int().positive(),
	child: z.int().positive(),
});

function start(file: string): string {
	const fees = Fees.parse(JSON.parse(file));
	return `ready, ${fees.adult} cents for adults and ${fees.child} for children`;
}
```

Verdict: fine
Why: it throws, and at the start that is exactly what is wanted
Sure: 85%

## Next time
