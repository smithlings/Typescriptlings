// I AM NOT DONE

// This exercise grows in stages, like a feature after it ships. The runner shows
// the next stage's tests once this one passes. After each stage it prints how many
// lines and files you changed, next to the reference.
//
// A mountain hut has a page where guests write about their stay. `hutApp` makes the
// server for it. It keeps the comments in memory.
//
//	POST /comments          { "name": "Ada", "text": "Good soup" }
//	GET  /comments?page=2   { "total": 23, "comments": [...] }
//	GET  /comments/7        one comment, for a link that somebody sends to a friend
//
// Done when: `hutApp` passes the tests of every stage. A comment in an answer is
// `{ id, name, text }`, and the ids count up from 1. The newest comment comes first, with ten on
// each page. Without `page` it is page 1, and a page after the last one is empty. `name` and `text`
// need at least one character that is not a space, and they are saved as they were sent. A new
// comment gives 201, a wrong body or a page that is not a whole number from 1 on gives 400, and a
// comment that is not there gives 404.
import { Hono } from "hono";

export function hutApp(): Hono {
	const app = new Hono();
	app.all("*", (c) => c.text("not written yet", 501));
	return app;
}
