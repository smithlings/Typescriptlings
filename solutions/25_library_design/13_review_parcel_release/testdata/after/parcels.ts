import { z } from "zod";

const Parcel = z.object({
	id: z.string(),
	status: z.enum(["waiting", "moving", "delivered"]),
	/** When it was delivered, as an ISO date. */
	deliveredAt: z.string().optional(),
});
export type Parcel = z.infer<typeof Parcel>;

export interface ParcelsOptions {
	/** Where the parcel service is. A URL, so that a typing error shows at the start. */
	url: URL;
	key: string;
	/** Tests pass their own; the default is fetch. */
	request?: typeof fetch;
}

/** A parcel to send. */
export interface NewParcel {
	name: string;
	street: string;
	city: string;
	/** Two letters, such as "AT". */
	country: string;
	grams: number;
	/** What is inside, for the customs of the other country. */
	contents: string;
}

/** What went wrong is in `code`, so that an app can react to it. */
export class ParcelsError extends Error {
	override name = "ParcelsError";
	code: string;

	constructor(code: string, message: string) {
		super(message);
		this.code = code;
	}
}

export class Parcels {
	readonly #options: ParcelsOptions;

	constructor(options: ParcelsOptions) {
		this.#options = options;
	}

	/** One parcel. If the service does not know it, this throws a ParcelsError. */
	async track(id: string): Promise<Parcel> {
		return Parcel.parse(await this.#call(`parcels/${encodeURIComponent(id)}`));
	}

	/** All parcels with these ids that the service knows. */
	async find(ids: readonly string[]): Promise<Parcel[]> {
		return z.array(Parcel).parse(await this.#call(`parcels?${new URLSearchParams({ ids: ids.join(",") })}`));
	}

	async send(parcel: NewParcel): Promise<Parcel> {
		return Parcel.parse(await this.#call("parcels", { method: "POST", body: JSON.stringify(parcel) }));
	}

	/** How many days a parcel to this country takes. */
	async days(country: string): Promise<number> {
		const answer = z.object({ days: z.number() });
		return answer.parse(await this.#call(`countries/${encodeURIComponent(country)}`)).days;
	}

	async #call(path: string, init?: RequestInit): Promise<unknown> {
		const { url, key, request = fetch } = this.#options;
		const res = await request(new URL(path, url), { ...init, headers: { authorization: `Bearer ${key}` } });
		if (res.status === 404) throw new ParcelsError("unknown_id", `the parcel service does not know ${path}`);
		if (!res.ok) throw new ParcelsError("failed", `the parcel service answered ${res.status}`);
		return res.json();
	}
}
