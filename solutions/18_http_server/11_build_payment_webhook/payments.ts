// A language school sells its courses through a payment provider. When somebody
// has paid, the provider calls the school's server, and the student gets the
// place. PROVIDER.md is the provider's page about these calls. signature.ts can
// check a signature. The rest is yours to write.
//
// Anybody can send a POST to this address, and the provider sends some events
// more than once. Ids may be kept in memory here; a real server keeps them in its
// database.
//
// Done when: the app from `paymentsApp` takes the calls of PROVIDER.md. Build it in
// two parts; after the first one the first four tests pass, and you can take a break.
// Part 1, who is calling:
//  - A wrong or missing signature and a wrong or missing time get 401, and nothing
//    happens.
//  - A signed body that is no event gets 400. An event is a JSON object with a text
//    as `id` and a text as `type`. Types that the school does not need get 2xx.
// Part 2, the payment:
//  - A signed payment calls `enrol` once for its id, with a `Payment`. The answer
//    is 2xx only when that worked, and 5xx when it did not.
//  - After that, `sendReceipt` is called once. It can take a minute, and the
//    answer does not wait for it. If it fails, `log` gets the error.
//  - Two deliveries of one event at the same moment count as one. The second may
//    also get a status that is not 2xx, because the provider then comes back.
//  - A payment needs a text as `student`, a text as `course` and a number as
//    `amount`. One without them gets 400.
//  - `Deps` stays as it is.
import { Hono } from "hono";
import { isSignatureOf } from "./signature.ts";

export interface Payment {
	student: string;
	course: string;
	amountCents: number;
}

export interface Deps {
	/** The key for the signatures. */
	secret: string;
	/** The time in milliseconds, as Date.now gives it. */
	now: () => number;
	/** Gives the student the place in the course. Quick, and safe to call again when it rejected. */
	enrol: (payment: Payment) => Promise<void>;
	/** Sends a mail to the student. */
	sendReceipt: (payment: Payment) => Promise<void>;
	log: (err: unknown) => void;
}

const FIVE_MINUTES = 5 * 60 * 1000;

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

function parseJson(text: string): unknown {
	try {
		return JSON.parse(text);
	} catch {
		return undefined;
	}
}

function parsePayment(data: unknown): Payment | undefined {
	if (!isObject(data)) return undefined;
	const { student, course, amount } = data;
	if (typeof student !== "string" || typeof course !== "string" || typeof amount !== "number") return undefined;
	return { student, course, amountCents: Math.round(amount * 100) };
}

export function paymentsApp({ secret, now, enrol, sendReceipt, log }: Deps): Hono {
	const app = new Hono();
	/** By event id. A delivery that comes while the first is under way waits for the same promise. */
	const enrolments = new Map<string, Promise<void>>();

	app.post("/webhooks/payments", async (c) => {
		const time = c.req.header("x-pay-time") ?? "";
		const signature = c.req.header("x-pay-signature") ?? "";
		// The text as it came: parsed and written again, 120.0 would be 120, and the signature wrong.
		const body = await c.req.text();
		if (!isSignatureOf(`${time}.${body}`, signature, secret)) return c.json({ error: "wrong signature" }, 401);
		if (!(Math.abs(now() - Number(time) * 1000) <= FIVE_MINUTES)) return c.json({ error: "wrong time" }, 401);

		const event = parseJson(body);
		if (!isObject(event) || typeof event.id !== "string" || typeof event.type !== "string") return c.json({ error: "no event" }, 400);
		if (event.type !== "payment.succeeded") return c.body(null, 204);
		const payment = parsePayment(event.data);
		if (payment === undefined) return c.json({ error: "no payment data" }, 400);

		let enrolment = enrolments.get(event.id);
		if (enrolment === undefined) {
			const { id } = event;
			enrolment = enrol(payment);
			enrolments.set(id, enrolment);
			enrolment.then(
				() => sendReceipt(payment).catch(log),
				() => enrolments.delete(id),
			);
		}
		await enrolment;
		return c.body(null, 204);
	});

	app.onError((err, c) => {
		log(err);
		return c.json({ error: "please send it again" }, 500);
	});
	return app;
}

// Three designs pass the tests, and they differ in what the second of two deliveries
// at the same moment is told:
//  - Here it waits for the promise of the first and gets the same answer. The map
//    also grows with every payment, until a restart.
//  - A set of finished ids and one of ids in work: the second gets a 409, and the
//    provider sends it again. Simple, and right as long as somebody does come back.
//  - A row with the event id as its key, written in one transaction with the place.
//    This is the one for a real server, which restarts and runs more than once.
//
// The first two lose their ids when the server crashes between `enrol` and the
// answer. The provider then sends the event again and `enrol` runs a second time.
// That is why `Deps` promises that `enrol` is safe to call again. The third design
// does not need that promise, but the receipt can still get lost in such a crash.
