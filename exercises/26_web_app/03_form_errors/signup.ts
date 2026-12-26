// I AM NOT DONE

// A form with a mistake in it should come back to the person who sent it:
// the same form, with what they typed still in the fields and a message
// next to each field that is wrong. An empty form makes them type it all
// again, and a 200 tells scripts, tests and the browser's history that the
// request worked. 422 Unprocessable Content says "I understood the request,
// and its contents are not acceptable".
//
// A value put back into a field goes inside an attribute, so it must be
// escaped there too:
//
//	html`<input name="city" value="${city}">`
//
// Done when: the app from `createApp` answers a bad POST /signup with the
// form again, status 422, the user's values in the fields and an error per
// bad field, and a good one with 303 to /welcome.
import { Hono } from "hono";
import { html } from "hono/html";

type Values = { email: string; name: string };
/** A message for each field that is wrong. Partial means that any of the keys may be missing. */
type Errors = Partial<Record<keyof Values, string>>;

function signupForm(values: Values, errors: Errors): ReturnType<typeof html> {
	const error = (field: keyof Values) => (errors[field] === undefined ? "" : html`<p class="error">${errors[field]}</p>`);
	return html`<form method="post" action="/signup">
<label>Email <input name="email" value="${values.email}"></label>${error("email")}
<label>Name <input name="name" value="${values.name}"></label>${error("name")}
<button>Sign up</button>
</form>`;
}

function validate(values: Values): Errors {
	const errors: Errors = {};
	if (!values.email.includes("@")) errors.email = "Enter an email address, like ada@example.com.";
	if (values.name.trim() === "") errors.name = "Enter your name.";
	return errors;
}

export function createApp(): Hono {
	const app = new Hono();
	app.get("/signup", (c) => c.html(signupForm({ email: "", name: "" }, {})));
	app.post("/signup", async (c) => {
		// The fields of the form by name. A field can be missing or be a file, hence the String(...).
		const body = await c.req.parseBody();
		const values = { email: String(body.email ?? ""), name: String(body.name ?? "") };
		const errors = validate(values);
		if (Object.keys(errors).length > 0) return c.html(signupForm({ email: "", name: "" }, errors));
		return c.redirect("/welcome", 303);
	});
	return app;
}
