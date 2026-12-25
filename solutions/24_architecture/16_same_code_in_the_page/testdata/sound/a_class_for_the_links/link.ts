// Sound: one object for each side holds the shop
export interface Basket {
	customer: string;
	items: Record<string, number>;
}

export class Links {
	readonly #url: string;
	readonly #names: ReadonlyMap<string, string>;

	constructor(url: string, names: Record<string, string>) {
		this.#url = url;
		this.#names = new Map(Object.entries(names));
	}

	make(basket: Basket): string {
		for (const id of Object.keys(basket.items)) this.#name(id);
		const link = new URL(`${this.#url}/basket`);
		link.searchParams.set("b", new TextEncoder().encode(JSON.stringify(basket)).toBase64({ alphabet: "base64url", omitPadding: true }));
		return link.href;
	}

	read(link: string): string[] {
		const bytes = Uint8Array.fromBase64(new URL(link).searchParams.get("b") ?? "", { alphabet: "base64url" });
		const { customer, items }: Basket = JSON.parse(new TextDecoder().decode(bytes));
		return [`For ${customer}`, ...Object.entries(items).map(([id, count]) => `${count} x ${this.#name(id)}`)];
	}

	#name(id: string): string {
		const name = this.#names.get(id);
		if (name === undefined) throw new Error(`the shop has no article "${id}"`);
		return name;
	}
}
