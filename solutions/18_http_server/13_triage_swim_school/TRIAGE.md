# Triage: the swim school

Nine pieces from the web server of a swim school. They use Hono, as in this chapter, and Node 26. The text above
each one says what it has to do and what surrounds it. For each one decide:

- **fine**: it does what the text above it promises,
- **broken**: it does not, in a situation that will come up,
- **depends**: a fact that is not given here decides it. Name that fact.

Some of these are fine, and some of the fine ones look wrong. Give yourself about a
minute each and do not run anything. Write the verdict, then why, then how sure you
are, from 50% (a coin toss) to 100%. The percent sign locks your answer, and the
runner explains that case before you go on to the next.

## 1. A place in the course

The app on the parents' phones sends the sign-up. When it gets no answer, it sends the
request again a little later. With an answer, it looks at `res.ok`: it shows "See you at the pool!" or, if that is false, the `error`.
`courses.join` gives false when the course is full.

```ts
interface Courses {
	join(course: string, child: string): Promise<boolean>;
}

function signUpRoutes(courses: Courses): Hono {
	const app = new Hono();
	app.post("/courses/:id/children/:child", async (c) => {
		const joined = await courses.join(c.req.param("id"), c.req.param("child"));
		if (!joined) return c.json({ error: "this course is full" });
		return c.json({ joined: true }, 201);
	});
	return app;
}
```

Verdict: broken
Why: a full course is answered with 200, so the app says "See you at the pool!"
Sure: 90%

## 2. A course of another school

Several swim schools share the server. No school may find out which courses another one offers.
`school` is the school whose key came with the request, and the key was checked before. The course numbers count up
from 1.

```ts
interface Course {
	id: number;
	school: string;
	title: string;
}

function courseRoute(courses: Map<number, Course>, school: string): Hono {
	const app = new Hono();
	app.get("/courses/:id", (c) => {
		const course = courses.get(Number(c.req.param("id")));
		if (course === undefined || course.school !== school) return c.json({ error: "no such course" }, 404);
		return c.json(course);
	});
	return app;
}
```

Verdict: fine
Why: with 403 a school could count up the numbers and learn which courses exist
Sure: 90%

## 3. Places for a group

A kindergarten books several places at once with a form on the website. Anybody can open the
form. There must never be more children in the water than the course has places.

```ts
interface Course {
	free: number;
}

function groupRoute(course: Course): Hono {
	const app = new Hono();
	app.post("/places", async (c) => {
		const { places } = (await c.req.json()) as { places: number };
		if (places > course.free) return c.json({ error: "not enough places" }, 409);
		course.free -= places;
		return c.json({ free: course.free }, 201);
	});
	return app;
}
```

Verdict: broken
Why: nothing checks the body, and -20 places make 20 more free
Sure: 90%

## 4. Closed for cleaning

While the pool is being cleaned, every address has to answer 503 and nothing may be booked. `isClosed`
is asked at each request, because the staff switch it on and off. All other routes are added to the app that this
function gives back.

```ts
function withCleaning(isClosed: () => boolean): Hono {
	const app = new Hono();
	app.use(async (c, next) => {
		if (isClosed()) {
			c.header("Retry-After", "3600");
			return c.text("We are cleaning the pool.", 503);
		}
		return next();
	});
	return app;
}
```

Verdict: fine
Why: it returns an answer and does not call next, so no route runs
Sure: 90%

## 5. Only for trainers

Trainers write down which children passed the badge. Nobody else may do that. `isTrainer` checks
the key of the request.

```ts
interface Badges {
	award(child: string): Promise<void>;
}

function trainerRoutes(isTrainer: (key: string | undefined) => boolean, badges: Badges): Hono {
	const app = new Hono();
	app.use("/badges/*", async (c, next) => {
		if (!isTrainer(c.req.header("x-key"))) {
			c.json({ error: "only for trainers" }, 403);
		}
		await next();
	});
	app.put("/badges/:child", async (c) => {
		await badges.award(c.req.param("child"));
		return c.body(null, 204);
	});
	return app;
}
```

Verdict: broken
Why: the 403 is made but not returned, so the route runs and the child gets the badge
Sure: 90%

## 6. A link in the mail

The evening before a lesson, the parents get a mail with the sentence "Mia cannot come? Click here." The link has a
long random code, so nobody can guess it. A lesson may only be cancelled when the parents want that. Many of
them read their mail at work, where a program checks every link in a mail before it is delivered.

```ts
interface Lessons {
	cancel(code: string): Promise<boolean>;
}

function cancelRoute(lessons: Lessons): Hono {
	const app = new Hono();
	app.get("/cancel/:code", async (c) => {
		const known = await lessons.cancel(c.req.param("code"));
		return known ? c.text("The lesson is cancelled.") : c.text("We do not know this link.", 404);
	});
	return app;
}
```

Verdict: broken
Why: the program that checks links sends a GET, and that alone cancels the lesson
Sure: 90%

## 7. The page of a child

The page of a child shows the name, the course, and the trainer of that course. Every question to the database
takes about 5 ms. The page should be there within 100 ms.

```ts
interface Db {
	child(id: string): Promise<{ name: string; course: string } | undefined>;
	course(id: string): Promise<{ title: string; trainer: string }>;
	trainer(id: string): Promise<{ name: string }>;
}

function childRoute(db: Db): Hono {
	const app = new Hono();
	app.get("/children/:id", async (c) => {
		const child = await db.child(c.req.param("id"));
		if (child === undefined) return c.json({ error: "no such child" }, 404);
		const course = await db.course(child.course);
		const trainer = await db.trainer(course.trainer);
		return c.json({ child: child.name, course: course.title, trainer: trainer.name });
	});
	return app;
}
```

Verdict: fine
Why: each question needs the answer to the one before, and three times 5 ms is quick enough
Sure: 90%

## 8. The timetable, kept in memory

The timetable is read a thousand times an hour and changed about once a week by the secretary, always through
the `PUT` below. After a change, everybody has to see the new one.

```ts
interface Store {
	read(): Promise<string>;
	write(text: string): Promise<void>;
}

async function timetableRoutes(store: Store): Promise<Hono> {
	let kept = await store.read();
	const app = new Hono();
	app.get("/timetable", (c) => c.text(kept));
	app.put("/timetable", async (c) => {
		const text = await c.req.text();
		await store.write(text);
		kept = text;
		return c.body(null, 204);
	});
	return app;
}
```

Verdict: depends
Why: it is right with one process; with two, the other one keeps the old timetable
Sure: 90%

## 9. Five wrong passwords

After five wrong passwords, an address on the internet has to wait until the next hour. `wrong` is emptied
every hour and counted up by the login route. The server is the only process. `x-forwarded-for` is a
request header that is meant to hold the visitor's address.

```ts
function loginGuard(wrong: Map<string, number>): Hono {
	const app = new Hono();
	app.use("/login", async (c, next) => {
		const address = c.req.header("x-forwarded-for") ?? "unknown";
		if ((wrong.get(address) ?? 0) >= 5) return c.text("Please wait an hour.", 429);
		return next();
	});
	return app;
}
```

Verdict: depends
Why: it depends on whether a proxy in front replaces x-forwarded-for, or the visitor can write it
Sure: 90%

## Next time
