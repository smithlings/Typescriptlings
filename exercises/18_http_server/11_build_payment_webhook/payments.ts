// I AM NOT DONE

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

export function paymentsApp(_deps: Deps): Hono {
	const app = new Hono();
	app.post("/webhooks/payments", (c) => c.text("not written yet", 501));
	return app;
}
