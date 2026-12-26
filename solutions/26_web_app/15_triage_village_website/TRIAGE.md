# Triage: the website of a village

Nine pieces from the website of a village. They use Hono and `html`, as in this chapter. The text above
each one says what it has to do and what surrounds it. For each one decide:

- **fine**: it does what the text above it promises,
- **broken**: it does not, in a situation that will come up,
- **depends**: a fact that is not given here decides it. Name that fact.

Some of these are fine, and some of the fine ones look wrong. Give yourself about a
minute each and do not run anything. Write the verdict, then why, then how sure you
are, from 50% (a coin toss) to 100%. The percent sign locks your answer, and the
runner explains that case before you go on to the next.

## 1. A new event

Clubs enter their events in a form with a title, a date and a long description. When something is wrong with the date, the
form comes back, and the club corrects only the date. `eventForm` gives the page with the form, with the error if there is one.

```ts
interface Event {
	title: string;
	date: string;
	text: string;
}

function eventRoutes(events: Event[], eventForm: (error?: string) => HtmlEscapedString): Hono {
	const app = new Hono();
	app.get("/events/new", (c) => c.html(eventForm(c.req.query("error"))));
	app.post("/events", async (c) => {
		const body = await c.req.parseBody();
		const event = { title: String(body.title ?? ""), date: String(body.date ?? ""), text: String(body.text ?? "") };
		if (!/^\d{4}-\d{2}-\d{2}$/.test(event.date)) return c.redirect("/events/new?error=date", 303);
		events.push(event);
		return c.redirect("/events", 303);
	});
	return app;
}
```

Verdict: broken
Why: after the redirect the form is empty, and the long description is gone
Sure: 85%

## 2. Large letters

Visitors can choose large letters. The setting has to stay when they come back. A small script in each page reads
the cookie `letters` and sets the size before the page is drawn. `maxAge` is a time in seconds.

```ts
function letterRoute(): Hono {
	const app = new Hono();
	app.post("/letters", async (c) => {
		const body = await c.req.parseBody();
		const size = body.size === "large" ? "large" : "normal";
		setCookie(c, "letters", size, { path: "/", sameSite: "Lax", secure: true, maxAge: 31_536_000 });
		return c.redirect("/", 303);
	});
	return app;
}
```

Verdict: fine
Why: the page script has to read it, and nobody gains anything by having it
Sure: 80%

## 3. Search on the notice board

Everybody in the village can put a notice on the board, such as "Bicycle for sale". A search shows the notices that
contain a word, and the word stands out. Whatever people write is shown as text.

```ts
function resultPage(word: string, notices: readonly string[]) {
	const found = notices.filter((notice) => notice.includes(word));
	const items = found.map((notice) => html`<li>${raw(notice.replaceAll(word, `<mark>${word}</mark>`))}</li>`);
	return html`<h1>${found.length} notices with "${word}"</h1><ul>${items}</ul>`;
}
```

Verdict: broken
Why: raw switches the escaping off for the whole notice, not just for the mark
Sure: 95%

## 4. News from the town hall

The news have bold words, links and pictures, so they are kept as HTML. `news.read` takes one out of the database.
No visitor may be harmed by what another person wrote.

```ts
interface News {
	read(id: string): Promise<{ title: string; body: string } | undefined>;
}

function newsRoute(news: News): Hono {
	const app = new Hono();
	app.get("/news/:id", async (c) => {
		const item = await news.read(c.req.param("id"));
		if (item === undefined) return c.text("There is no such news.", 404);
		return c.html(html`<article><h1>${item.title}</h1>${raw(item.body)}</article>`);
	});
	return app;
}
```

Verdict: depends
Why: it depends on who can write the body, and whether it is cleaned before it is stored
Sure: 85%

## 5. What does the hall cost?

A form asks for which evening somebody wants the village hall, and the page answers with the price. Nothing is
booked, and nothing is stored.

```ts
function priceRoute(prices: ReadonlyMap<string, string>): Hono {
	const app = new Hono();
	app.post("/hall/price", async (c) => {
		const evening = String((await c.req.parseBody()).evening ?? "");
		const price = prices.get(evening);
		if (price === undefined) return c.html(html`<p>Please choose an evening.</p>`, 422);
		return c.html(html`<p>The hall costs ${price} on a ${evening}.</p>`);
	});
	return app;
}
```

Verdict: fine
Why: a reload asks for the price again and changes nothing
Sure: 80%

## 6. Signing out

The computer in the library is used by many people. After signing out, the session is over, and even somebody who has
copied the cookie before cannot get in with it. All other routes ask `sessions` who is there.

```ts
function sessionRoutes(sessions: Map<string, string>, check: (name: string, password: string) => boolean): Hono {
	const app = new Hono();
	app.post("/login", async (c) => {
		const body = await c.req.parseBody();
		const name = String(body.name ?? "");
		if (!check(name, String(body.password ?? ""))) return c.text("Wrong name or password.", 401);
		const id = randomBytes(32).toString("hex");
		sessions.set(id, name);
		setCookie(c, "session", id, { path: "/", httpOnly: true, secure: true, sameSite: "Lax" });
		return c.redirect("/", 303);
	});
	app.post("/logout", (c) => {
		deleteCookie(c, "session", { path: "/" });
		return c.redirect("/", 303);
	});
	return app;
}
```

Verdict: broken
Why: only the browser forgets the session, and the server still knows it
Sure: 90%

## 7. A new telephone number

Members of the fire brigade are called by telephone, so nobody but the member may change the number. The login is
in another file and sets the cookie `session`. This function gives back all there is about telephone numbers.

```ts
function phoneRoute(sessions: ReadonlyMap<string, string>, phones: Map<string, string>): Hono {
	const app = new Hono();
	app.post("/phone", async (c) => {
		const member = sessions.get(getCookie(c, "session") ?? "");
		if (member === undefined) return c.text("Please sign in.", 401);
		const phone = String((await c.req.parseBody()).phone ?? "");
		if (!/^\+?[\d ]{6,20}$/.test(phone)) return c.text("This is not a telephone number.", 422);
		phones.set(member, phone);
		return c.redirect("/me", 303);
	});
	return app;
}
```

Verdict: depends
Why: it depends on SameSite of the session cookie, or on a guard that refuses forms from other sites
Sure: 75%

## 8. On to the archive

When a search finds nothing, the page offers to look for the same words in the archive. That has to work for
every search, also for "Tom & Jerry" and "50% off". `encodeURIComponent` rewrites the characters that have a
meaning in an address, such as `&` and `%`.

```ts
function nothingFound(words: string) {
	const address = `/archive?q=${encodeURIComponent(words)}`;
	return html`<p>We found nothing for ${words}. <a href="${address}">Look in the archive</a></p>`;
}
```

Verdict: fine
Why: the words are inside an address, and the address is inside HTML, so each step has its own escaping
Sure: 85%

## 9. Tidying up the board

Only the clerk may delete notices, and none may disappear without her will. The session cookie has `SameSite=Lax`, and the
guard from exercise 06 stands in front of all routes. The list for the clerk has a link "Delete" behind each notice.
She reads every new notice and follows the links in it.

```ts
function deleteRoute(notices: Map<string, string>, isClerk: (c: Context) => boolean): Hono {
	const app = new Hono();
	app.get("/notices/:id/delete", (c) => {
		if (!isClerk(c)) return c.text("Only for the clerk.", 403);
		notices.delete(c.req.param("id"));
		return c.redirect("/notices", 303);
	});
	return app;
}
```

Verdict: broken
Why: a link in a notice can lead to this address, and the clerk deletes something by following it
Sure: 80%

## Next time
