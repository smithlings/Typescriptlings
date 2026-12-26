import assert from "node:assert/strict";
import type { Hono } from "hono";

const HOST = "http://club.example";

/** A piece of the page: a tag, or the text between two tags. */
interface Piece {
	/** "form" for `<form>`, "/form" for `</form>`, and "" for text. */
	tag: string;
	attributes: Map<string, string>;
	text: string;
}

/** Something in a form that can be filled in or chosen. `on` says whether it is sent. */
interface Control {
	kind: "text" | "hidden" | "box" | "one of";
	name: string;
	value: string;
	on: boolean;
}

export interface Filled {
	/** What to write into the box for text. */
	text?: string;
	/** The values to choose, and no others. */
	choices?: string[];
}

/** What somebody sees and does in a browser: open an address, fill in the form, click on a link. */
export class Browser {
	readonly #app: Hono;
	readonly #cookies = new Map<string, string>();
	#page: Piece[] = [];
	/** What stands in the address bar. */
	address = "/";

	constructor(app: Hono) {
		this.#app = app;
	}

	async open(address: string): Promise<void> {
		await this.#go(new Request(new URL(address, HOST + this.address)));
	}

	/** Fills in the form of the page that is open, and sends it. What is left out stays as the page shows it. */
	async send({ text, choices }: Filled): Promise<void> {
		const { form, controls } = this.#form();
		for (const control of controls) {
			if (control.kind === "text" && text !== undefined) control.value = text;
			if (choices === undefined) continue;
			if (control.kind === "box") control.on = choices.includes(control.value);
			if (control.kind === "one of") control.on = control.value === (choices[0] ?? "");
		}
		if (choices !== undefined) assert.deepEqual(chosen(controls), choices.toSorted(), "the form has no way to choose these values");
		const fields = new URLSearchParams(controls.filter(({ on, name }) => on && name !== "").map(({ name, value }) => [name, value]));
		const target = new URL(form.attributes.get("action") ?? "", HOST + this.address);
		if (form.attributes.get("method")?.toLowerCase() === "post") {
			await this.#go(new Request(target, { method: "POST", body: fields }));
		} else {
			target.search = String(fields);
			await this.#go(new Request(target));
		}
	}

	async click(text: string): Promise<void> {
		const links = this.#page.flatMap((piece, at) =>
			piece.tag === "a" ? [{ text: this.#textFrom(at, ["/a"]), to: piece.attributes.get("href") }] : [],
		);
		const link = links.find((one) => one.text === text);
		assert.ok(link, `there is no link "${text}", only: ${links.map((one) => one.text).join(", ")}`);
		await this.open(link.to ?? "");
	}

	/** What stands in the box for text, and the values that are chosen in the form. */
	shown(): Required<Filled> {
		const { controls } = this.#form();
		return { text: controls.find((control) => control.kind === "text")?.value ?? "", choices: chosen(controls) };
	}

	/** The text of each list item. */
	items(): string[] {
		return this.#page.flatMap((piece, at) => (piece.tag === "li" ? [this.#textFrom(at, ["li", "/li", "/ul", "/ol"])] : []));
	}

	/** Whether the page has a tag with this name, which it runs or shows, and not only text that looks like one. */
	has(tag: string): boolean {
		return this.#page.some((piece) => piece.tag === tag);
	}

	async #go(request: Request): Promise<void> {
		if (this.#cookies.size > 0) request.headers.set("cookie", Array.from(this.#cookies, (pair) => pair.join("=")).join("; "));
		const res = await this.#app.request(request);
		for (const cookie of res.headers.getSetCookie()) {
			const [pair = ""] = cookie.split(";");
			this.#cookies.set(pair.slice(0, pair.indexOf("=")), pair.slice(pair.indexOf("=") + 1));
		}
		const { pathname, search } = new URL(request.url);
		this.address = pathname + search;
		const location = res.headers.get("location");
		if (res.status >= 300 && res.status < 400 && location !== null) return this.open(location);
		const page = await res.text();
		assert.equal(res.status, 200, `${request.method} ${this.address} answers ${res.status}: ${page}`);
		this.#page = piecesOf(page);
	}

	/** The text after the tag at this place, up to one of the tags in `ends`. */
	#textFrom(at: number, ends: readonly string[]): string {
		const rest = this.#page.slice(at + 1);
		const end = rest.findIndex((piece) => ends.includes(piece.tag));
		const inside = rest.slice(0, end === -1 ? undefined : end);
		return inside
			.map((piece) => piece.text)
			.join("")
			.replaceAll(/\s+/g, " ")
			.trim();
	}

	#form(): { form: Piece; controls: Control[] } {
		const start = this.#page.findIndex((piece) => piece.tag === "form");
		const form = this.#page[start];
		assert.ok(form, `there is no form on ${this.address}`);
		const end = this.#page.findIndex((piece) => piece.tag === "/form");
		// A control outside of the form can name the form that it belongs to.
		const belongs = (piece: Piece, at: number): boolean => {
			const named = piece.attributes.get("form");
			return named === undefined ? at > start && at < end : named === form.attributes.get("id");
		};
		const controls = this.#page.flatMap((piece, at) => (belongs(piece, at) ? this.#controlsAt(piece, at) : []));
		assert.equal(controls.filter((control) => control.kind === "text").length, 1, "the form has one box for text");
		return { form, controls };
	}

	#controlsAt({ tag, attributes }: Piece, at: number): Control[] {
		const name = attributes.get("name") ?? "";
		const value = attributes.get("value");
		if (tag === "textarea") return [{ kind: "text", name, value: this.#page[at + 1]?.text ?? "", on: true }];
		if (tag === "select") {
			const end = this.#page.findIndex((piece, place) => place > at && piece.tag === "/select");
			const kind = attributes.has("multiple") ? "box" : "one of";
			const options = this.#page.slice(0, end).flatMap((piece, place): Control[] => {
				if (place < at || piece.tag !== "option") return [];
				const text = this.#textFrom(place, ["option", "/option", "/select"]);
				return [{ kind, name, value: piece.attributes.get("value") ?? text, on: piece.attributes.has("selected") }];
			});
			if (kind === "one of" && options[0] !== undefined && !options.some((option) => option.on)) options[0].on = true;
			return options;
		}
		if (tag !== "input") return [];
		const on = attributes.has("checked");
		switch (attributes.get("type")?.toLowerCase() ?? "text") {
			case "text":
			case "search":
				return [{ kind: "text", name, value: value ?? "", on: true }];
			case "hidden":
				return [{ kind: "hidden", name, value: value ?? "", on: true }];
			case "checkbox":
				return [{ kind: "box", name, value: value ?? "on", on }];
			case "radio":
				return [{ kind: "one of", name, value: value ?? "on", on }];
			default:
				return [];
		}
	}
}

/** The values that are chosen, in the order of the alphabet. An empty value stands for no choice. */
function chosen(controls: readonly Control[]): string[] {
	return controls
		.filter(({ kind, on, value }) => (kind === "box" || kind === "one of") && on && value !== "")
		.map((control) => control.value)
		.toSorted();
}

/** Takes the page apart. Comments and what stands in a script or a style belong to nobody. */
function piecesOf(page: string): Piece[] {
	const pattern =
		/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1\s*>|<!doctype[^>]*>|<(\/?[a-z][a-z0-9-]*)((?:"[^"]*"|'[^']*'|[^"'>])*)>|[^<]+|</gi;
	return Array.from(page.matchAll(pattern), ([all, script, tag, attributes]) => ({
		tag: (script ?? tag ?? "").toLowerCase(),
		attributes: attributesOf(attributes ?? ""),
		text: script === undefined && tag === undefined && !all.startsWith("<!") ? unescaped(all) : "",
	}));
}

function attributesOf(text: string): Map<string, string> {
	const attributes = new Map<string, string>();
	for (const [, key = "", a, b, c] of text.matchAll(/([^\s=/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"']+)))?/g)) {
		const name = key.toLowerCase();
		// When a tag has the same attribute twice, the first one counts.
		if (!attributes.has(name)) attributes.set(name, unescaped(a ?? b ?? c ?? ""));
	}
	return attributes;
}

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/** `&lt;`, `&#60;` and `&#x3c;` are three ways to write the same character. */
function unescaped(text: string): string {
	return text.replaceAll(/&(?:#x([0-9a-f]+)|#([0-9]+)|([a-z]+));/gi, (all, hex?: string, decimal?: string, name?: string) => {
		if (name !== undefined) return NAMED[name] ?? all;
		return String.fromCodePoint(hex === undefined ? Number(decimal) : Number.parseInt(hex, 16));
	});
}
