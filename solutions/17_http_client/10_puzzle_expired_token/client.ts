// "Ten requests find out at the same moment that the login has expired. The user
// must notice nothing, and the server must see one renewal."
//
// The day view of a vet's practice asks for ten things at once: the calendar,
// the stock, the phone notes. A login is a token that lasts for two or three
// hours, so on a long day several of them run out. The server then answers 401 to
// whoever still uses the old one. `renew` asks the server for a new token. The
// moment that one is made, every older token is dead. A login that gets renewed
// twice looks stolen, and the server locks the account until the practice phones.
//
// Done when: `PracticeClient` sends every request with a login,
//  - and a request that met an expired login still gets its real answer, whenever
//    the 401 arrives. Its headers and its body reach the server byte for byte
//  - with one call of `renew` for each login that expired
//  - an address that says 401 to a fresh login too gives its caller that 401
//  - when `renew` fails, the requests that needed it reject with its error, and
//    the client works again as soon as a renewal or `signIn` succeeds
//  - a request made after `signIn` uses that token at once, even if a renewal is
//    still under way. The token of that older renewal does not replace it,
//    and when the typed login expires in its turn, it gets a renewal of its own
//  - two cases are left open: a request that was waiting for that older renewal already,
//    when the renewal never ends, or when the typed login has expired as well; and a 401
//    that arrives so late that the login after it has expired too.
/** Sends a request to the practice's server. A request can be sent once: its body is used up then. */
export type Send = (request: Request) => Promise<Response>;

export class PracticeClient {
	readonly #send: Send;
	readonly #renew: () => Promise<string>;
	#token: string;
	/** The latest renewal, and the token that it replaces. */
	#renewal: { readonly of: string; readonly done: Promise<void> } | undefined;

	constructor(send: Send, renew: () => Promise<string>, token: string) {
		this.#send = send;
		this.#renew = renew;
		this.#token = token;
	}

	/** The user typed the password again. */
	signIn(token: string): void {
		this.#token = token;
	}

	async fetch(request: Request): Promise<Response> {
		const used = this.#token;
		const res = await this.#sendWith(used, request);
		if (res.status !== 401) return res;
		// A 401 speaks about the token that was sent. If there is a newer one by now, that is all we need.
		if (used === this.#token) await this.#renewed(used);
		return this.#sendWith(this.#token, request);
	}

	/** Everyone who holds the same expired token waits for the same renewal. */
	#renewed(expired: string): Promise<void> {
		// One of an older login may still be under way. It is of no use here, and it may never end.
		if (this.#renewal?.of === expired) return this.#renewal.done;
		const done = this.#renew()
			.then((token) => {
				// Not if somebody signed in while we waited.
				if (this.#token === expired) this.#token = token;
			})
			.finally(() => {
				if (this.#renewal === renewal) this.#renewal = undefined;
			});
		const renewal = { of: expired, done };
		this.#renewal = renewal;
		return done;
	}

	/** Sends a copy, so that the request itself can be sent again. */
	#sendWith(token: string, request: Request): Promise<Response> {
		const copy = request.clone();
		copy.headers.set("authorization", `Bearer ${token}`);
		return this.#send(copy);
	}
}
