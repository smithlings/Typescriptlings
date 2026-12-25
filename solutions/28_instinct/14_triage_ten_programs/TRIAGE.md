# Triage: ten programs

Ten pieces of code from ten programs that have nothing to do with each other. They can be
about anything from the earlier chapters. For each one decide:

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

## 1. Keys at the gym

A gym reads the list of its locker keys from a file. Every line has the number of a member and
then the number of a locker, such as `M204;17`. Some members have two lockers, and a locker
belongs to one member. The map says for each locker who has the key.

```ts
type Keys = Map<string, string>;

function handOut(keys: Keys, locker: string, member: string): void {
	if (keys.has(locker)) throw new Error(`locker ${locker} is taken`);
	keys.set(locker, member);
}

function readKeys(lines: readonly string[]): Keys {
	const keys: Keys = new Map();
	for (const line of lines) {
		const [member = "", locker = ""] = line.split(";");
		handOut(keys, member, locker);
	}
	return keys;
}
```

Verdict: broken
Why: the call passes the member first, but handOut wants the locker first
Sure: 90%

## 2. Frost at night

When it freezes in a greenhouse, the person on duty gets a warning and, a minute later, the
temperature. Both messages go to the same person, because whoever got the warning is already on
the way. At a change of shift, other code sets `onDuty` to the next name, and to `null` when the
greenhouse closes for the winter.

```ts
interface Greenhouse {
	onDuty: string | null;
}

type Send = (name: string, text: string) => Promise<void>;

async function warn(house: Greenhouse, measure: () => Promise<number>, send: Send): Promise<void> {
	const { onDuty } = house;
	if (onDuty === null) return;
	await send(onDuty, "Frost! Please come.");
	const degrees = await measure();
	await send(onDuty, `It is ${degrees} degrees now.`);
}
```

Verdict: fine
Why: onDuty is a const copy, so the second message goes to the person who got the first
Sure: 90%

## 3. Five more minutes

An alarm clock on the phone rings again after some minutes. People choose the number with a
slider from 0 to 30, and at its left end the slider shows a word instead of the 0. Alarms
from before there was a slider have no `snooze` and ring again after 10 minutes. The 0 is
stored like any other number. If this function returned 0, the caller would set no second
alarm.

```ts
interface Alarm {
	time: string;
	snooze?: number;
}

function minutesUntilNextRing(alarm: Alarm): number {
	return alarm.snooze || 10;
}
```

Verdict: depends
Why: whether the word at the left end of the slider means off or the usual time
Sure: 90%

## 4. Into the archive

A radio station puts its shows into an archive. An upload takes minutes, and the editor can
cancel it, which aborts `signal`. A cancelled upload leaves nothing behind. A show that is
uploaded has to be listed too, or nobody will ever find it. `list` gives up by itself after
five seconds. The page then shows the error and a button that lists the show. The archive
can tell the page which shows are not listed yet.

```ts
interface Archive {
	upload(show: Blob, signal: AbortSignal): Promise<string>;
	list(id: string): Promise<void>;
}

async function publish(archive: Archive, show: Blob, signal: AbortSignal): Promise<string> {
	const id = await archive.upload(show, signal);
	await archive.list(id);
	return id;
}
```

Verdict: fine
Why: after the upload the show must be listed, so the second step should not be cancelled
Sure: 90%

## 5. The voucher from spring

The shop of a museum takes vouchers. `SPRING-10` ended on 31 May, and for a day after that `redeem`
throws an error with the word "expired" in it. A test calls this function with the real `redeem`.
The test has to turn red as soon as the shop takes an old voucher.

```ts
function refusesOldVoucher(redeem: (code: string, day: string) => number): void {
	try {
		redeem("SPRING-10", "2026-06-01");
	} catch (error) {
		assert.match(String(error), /expired/);
	}
}
```

Verdict: broken
Why: when redeem accepts the voucher, nothing throws and no assertion runs
Sure: 90%

## 6. What to buy

A site with recipes makes a shopping list. The ids of the chosen recipes stand in the address of the
page, where anybody can write what they like. The caller has made sure that there are between 1
and 30 of them. An id that does not exist adds nothing to the list. In SQL, `recipe IN (4, 7)` is
true for the rows where `recipe` is one of the values in the brackets.

```ts
function shoppingList(db: DatabaseSync, ids: readonly string[]) {
	const marks = ids.map(() => "?").join(", ");
	const query = `SELECT name, amount FROM ingredients WHERE recipe IN (${marks}) ORDER BY name`;
	return db.prepare(query).all(...ids);
}
```

Verdict: fine
Why: only question marks get into the SQL, and the ids are passed separately
Sure: 90%

## 7. The best three

A chess club ends every evening with a prize for the three players with the most points.
When two have the same number, the one who signed up first goes first. The caller keeps
`players` in the order in which they signed up and calls this once, at the end. Afterwards
the program saves `players` for the next evening, still in that order.

```ts
interface Player {
	name: string;
	points: number;
}

function prizes(players: Player[]): string[] {
	const [first, second, third] = players.sort((a, b) => b.points - a.points);
	return [first, second, third].flatMap((player) => (player ? [player.name] : []));
}
```

Verdict: broken
Why: sort changes the order of the caller's array, and that order is saved
Sure: 90%

## 8. A personal best

A running club stores one line of text for each runner, and only these two functions write or read it.
`best` is the fastest time so far, in seconds. The first run of a new member is always a personal
best, since there is nothing to compare it with.

```ts
interface Runner {
	name: string;
	best: number;
}

const join = (name: string): string => JSON.stringify({ name, best: Number.POSITIVE_INFINITY });

function finish(line: string, seconds: number): string {
	const runner = JSON.parse(line) as Runner;
	if (seconds < runner.best) runner.best = seconds;
	return JSON.stringify(runner);
}
```

Verdict: broken
Why: JSON has no Infinity, so best comes back as null, and no time is below null
Sure: 90%

## 9. A table for tonight

A restaurant takes bookings on its website. The field for the time sends text such as `09:30` or
`18:45`, and an empty text when nobody filled it in. A program can send anything. The caller compares the
result with `undefined` and asks again in that case. All other bookings are stored as minutes since
midnight.

```ts
function minutesOfDay(text: string): number | undefined {
	const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(text);
	if (match === null) return undefined;
	return Number(match[1]) * 60 + Number(match[2]);
}
```

Verdict: fine
Why: the pattern lets only two digits, a colon and two digits through, so Number cannot go wrong
Sure: 90%

## 10. Names on the board

The board in a sports hall has 12 places in a line and shows one character in each, whatever
character it is. A longer name has to end after its first 12 characters. The names come from the
register of the league.

```ts
function boardLine(name: string): string {
	return name.slice(0, 12).padEnd(12);
}
```

Verdict: depends
Why: whether the register allows names with characters like emoji, which take two units or more
Sure: 90%

## Next time
