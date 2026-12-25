# Triage: the planetarium

Eight changes to the program of a planetarium: its settings, and the code that goes with them.
The program runs on a server with Linux. Node 26 runs the `.ts` files as they are, there is no
build step, and `tsc` only checks the types. For each one decide:

- **fine**: it does what the text above it promises,
- **broken**: it does not, in a situation that will come up,
- **depends**: a fact that is not given here decides it. Name that fact.

Some of these are fine, and some of the fine ones look wrong. Give yourself about a
minute each and do not run the code. Write the verdict, then why, then how sure you
are, from 50% (a coin toss) to 100%. The percent sign locks your answer, and the runner
explains that case before you go on to the next.

## 1. The page at the entrance

The server is started with `/` as its working directory. The file `welcome.html` lies next to
this one. It changes only with a new version of the program, and then the server is started
again.

```ts
const WELCOME = readFileSync(join(import.meta.dirname, "welcome.html"), "utf8");

function welcomePage(): Response {
	return new Response(WELCOME, { headers: { "content-type": "text/html; charset=utf-8" } });
}
```

Verdict: fine
Why: it reads once, before the first visitor, and the path starts at this file
Sure: 90%

## 2. Asking the projector again

The projector sometimes misses a command, so the program tries again. How often is a setting in
the `.env` file. The file for a new installation has the line `RETRIES=` in it, and the manual
says: leave it empty for the usual 3.

```ts
async function sendCommand(send: () => Promise<boolean>, env: NodeJS.ProcessEnv): Promise<boolean> {
	const retries = Number(env.RETRIES ?? 3);
	for (let attempt = 0; attempt <= retries; attempt++) {
		if (await send()) return true;
	}
	return false;
}
```

Verdict: broken
Why: an empty RETRIES is "", and Number("") is 0, so nothing is tried again
Sure: 90%

## 3. Which dome

The change turns on `erasableSyntaxOnly`, so the old `enum` had to go. The text comes from the
address of a page, and visitors change it. An unknown dome has to be an error here, and the rest
of the program may rely on a `Dome`.

```ts
const Dome = { Large: "large", Small: "small" } as const;
type Dome = (typeof Dome)[keyof typeof Dome];

function readDome(text: string): Dome {
	const known: readonly string[] = Object.values(Dome);
	if (!known.includes(text)) throw new Error(`there is no dome ${JSON.stringify(text)}`);
	return text as Dome;
}
```

Verdict: fine
Why: the line before the cast checks at run time what the cast says
Sure: 90%

## 4. The folder that goes away

The folder `old/` has about 200 errors under `strict` and will be deleted on 1 March. Until then
it gets a config of its own. `npm run check` runs `tsc` and then `tsc -p old`, and a new version
goes out only when both pass. The new code has to stay under `strict`, and until March a new
version goes out every week.

```text
// tsconfig.json
{
	"compilerOptions": { "strict": true, "noEmit": true },
	"exclude": ["old"]
}

// old/tsconfig.json
{
	"extends": "../tsconfig.json",
	"compilerOptions": { "strict": false },
	"include": ["."],
	"exclude": []
}
```

Verdict: depends
Why: whether the new code imports anything from old/
Sure: 90%

## 5. The sign above the door

The sign shows the title of the show that is running, and nothing between two shows. The option
`noUncheckedIndexedAccess` gave 60 errors, so this change turns it off and takes out what was
written only for the compiler. The type check passes now.

```ts
interface Show {
	title: string;
	from: string;
	to: string;
}

/** `time` is a text such as "19:30", like `from` and `to`. */
function sign(shows: readonly Show[], time: string): string {
	const running = shows.filter((show) => show.from <= time && time < show.to);
	return running[0].title;
}
```

Verdict: broken
Why: between two shows running is empty, and running[0] is undefined
Sure: 90%

## 6. Errors from somebody else

Since its last update, the package that drives the star projector has four type errors in its
own `.d.ts` file. The program works. Nobody here can repair that file, so the change adds the
option below. When our `.ts` files call the package wrongly, the type check has to fail as
before.

```text
{
	"compilerOptions": {
		"strict": true,
		"noEmit": true,
		"skipLibCheck": true
	}
}
```

Verdict: fine
Why: it skips errors inside .d.ts files, and calls in our files are still checked
Sure: 90%

## 7. The tablet at the till

A tablet at the till shows the next show. Its browser is from the spring of 2020 and gets no
updates any more. The server reads `tablet/clock.js` when it starts, and sends that text to the
tablet. Since Monday the file has a line with `??=`, which came into JavaScript in 2021. The tablet
stays empty and reports `SyntaxError: Unexpected token '='`. So that it shows the next show again,
the change adds the line with `target` to the config of the folder. The type check passes, and so do
the tests of `nextShow`, which run in Node 26.

```text
// tablet/tsconfig.json
{
	"compilerOptions": {
		"strict": true,
		"checkJs": true,
		"noEmit": true,
		"target": "es2020"
	}
}
```

```ts
// tablet/clock.js
/**
 * @param {string} from
 * @param {string} [title]
 */
function nextShow(from, title) {
	title ??= "A surprise";
	return `${from} ${title}`;
}
```

Verdict: broken
Why: nothing writes a new file, so the tablet still gets the text with ??= in it
Sure: 90%

## 8. Tickets on a laptop

On a laptop nobody sets `DATABASE_FILE`, and the program is meant to use the practice file.
`new DatabaseSync(file)` opens a database, and makes the file if there is none. On
the server every ticket has to go into the real database. If that is not possible, the program
must not start. There, a start script runs before the program. It is not shown here.

```ts
const TICKETS = "CREATE TABLE IF NOT EXISTS tickets (id INTEGER PRIMARY KEY, seat TEXT NOT NULL) STRICT";

function openTickets(env: NodeJS.ProcessEnv): DatabaseSync {
	const db = new DatabaseSync(env.DATABASE_FILE ?? "practice.sqlite");
	db.exec(TICKETS);
	return db;
}
```

Verdict: depends
Why: whether the start script stops when DATABASE_FILE is missing or empty
Sure: 90%

## Next time
