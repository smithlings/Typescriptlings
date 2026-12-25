import assert from "node:assert/strict";
import { test } from "node:test";
import { forLog } from "./log.ts";

const SECRET = "hunter2-marker";

/** The text for a value. It must hold all of `found`, and nothing of the secret. */
function check(value: unknown, ...found: string[]): string {
	const text = forLog(value);
	assert.equal(typeof text, "string", "the log needs a text");
	assert.ok(!/hunt|ter2|mark|rker/.test(text), `the secret is in the log:\n${text}`);
	for (const part of found) assert.ok(text.includes(part), `the support team looks for "${part}" and finds only:\n${text}`);
	return text;
}

test("a login without its password", () => {
	check({ user: "ada", password: SECRET, tries: 3 }, "ada", "3");
});

test("the names in the shop: newPassword, X-Api-Token, PASSWORD", () => {
	check({ user: "ada", newPassword: SECRET, "X-Api-Token": SECRET, PASSWORD: SECRET, refresh_token: SECRET }, "ada");
});

test("a secret deep inside, and all that lies next to it", () => {
	const customer = { name: "Ada", login: { mail: "ada@example.com", password: SECRET } };
	check(
		{ order: 1182, parts: [{ item: { size: { cm: { height: 187, token: SECRET } } } }, customer] },
		"1182",
		"187",
		"Ada",
		"ada@example.com",
	);
});

test("a secret that is a number, a list or an object of its own", () => {
	const text = check({ token: 480112, passwords: [SECRET, SECRET], accessToken: { value: SECRET, until: 2027 }, id: 7 }, "7");
	assert.ok(!text.includes("480112"), `a token can be a number too:\n${text}`);
});

test("a customer whose password is her name", () => {
	const text = check({ user: "ada", password: "ada" }, "ada");
	assert.equal(text.split("ada").length - 1, 1, `once for the user, and not for the password:\n${text}`);
});

test("an address keeps everything except its token", () => {
	const mail = `Open https://shop.example/reset?lang=de&token=${SECRET}&step=2#form today`;
	check({ mail }, "Open https://shop.example/reset?lang=de", "step=2", "#form today");
	check([`/reset?resetToken=${SECRET}`, new URL(`https://shop.example/a?q=tulips&Token=${SECRET}`)], "/reset", "shop.example", "q=tulips");
	check(`GET /login?password=${SECRET}&lang=de&token=${SECRET}, then /cart?token=${SECRET}`, "GET /login", "lang=de", "/cart");
	check(`/login?user[password]=${SECRET}&X-Api-Token=${SECRET}&lang=de`, "/login", "lang=de");
});

test("an address behind a #, and a text with a percent sign", () => {
	check(`https://shop.example/#access_token=${SECRET}&lang=de`, "https://shop.example/", "lang=de");
	check("100% wool, 50 % off, see /sale?code=50%", "100% wool, 50 % off, see /sale?code=50%");
});

test("a Map, with a secret behind a key or inside a key", () => {
	const pages = new Map<unknown, unknown>([
		["password", SECRET],
		["cart", new Map([["items", 12]])],
		[`/reset?token=${SECRET}`, { opened: 41 }],
	]);
	check({ pages, seen: new Set(["tulips", { token: SECRET, page: 77 }]) }, "cart", "12", "/reset", "41", "tulips", "77");
	check({ [`/reset?token=${SECRET}`]: { opened: 58 } }, "/reset", "58");
	check(
		new Map<unknown, string>([
			[1, "one"],
			["1", "uno"],
		]),
		"one",
		"uno",
	);
});

test("two pages that differ only in their token", () => {
	const [first, second] = [`/reset?token=${SECRET}`, `/reset?token=${SECRET}-2`];
	check({ [first]: { opened: 41 }, [second]: { opened: 58 } }, "41", "58");
	check(
		new Map([
			[first, 43],
			[second, 59],
		]),
		"43",
		"59",
	);
	const text = check(new Set([first, second]));
	assert.equal(text.split("/reset").length - 1, 2, `the set has two pages:\n${text}`);
});

test("an address without parameters can be a name", () => {
	for (const page of ["https://shop.example/token", new URL("https://shop.example/token")]) check(new Map([[page, SECRET]]));
	check(new Map([[new URL(`https://shop.example/a?token=${SECRET}`), 61]]), "shop.example/a", "61");
});

test("an error with its name, its message and its cause", () => {
	const refused = Object.assign(new TypeError(`GET /pay?token=${SECRET} failed`), { status: 502, token: SECRET });
	const error = new Error("order 1182 is not paid", { cause: { step: "payment", refused } });
	check(error, "order 1182 is not paid", "payment", "TypeError", "GET /pay", "502");
	check(Object.assign(new Error("order 1183", { cause: "no answer" }), { status: 504 }), "order 1183", "no answer", "504");
});

test("an object that leads back to itself", () => {
	const order: Record<string, unknown> = { id: 1182, password: SECRET };
	order.customer = { name: "Ada", orders: [order] };
	const error = new Error("round and round");
	error.cause = { error };
	let deep: unknown = "at the bottom";
	for (let i = 0; i < 99; i++) deep = [deep];
	check(deep, "at the bottom");
	check({ order, error }, "1182", "Ada", "round and round");
	const session: Record<string, unknown> = { value: SECRET };
	session.self = session;
	check({ id: 1182, token: session }, "1182");
	const list: unknown[] = ["tulips"];
	list.push(list);
	const map = new Map<string, unknown>([["id", 1182]]);
	map.set("map", map);
	const set = new Set<unknown>(["rose"]);
	set.add(set);
	check([list, map, set], "tulips", "1182", "rose");
});

test("the same address for the delivery and the bill is there twice", () => {
	const address = { street: "Harbour 3", token: SECRET };
	const text = check({ delivery: address, bill: address });
	assert.equal(text.split("Harbour 3").length - 1, 2, `the bill has an address too:\n${text}`);
});

test("the value itself does not change", () => {
	const make = () => ({
		user: "ada",
		password: SECRET,
		list: [{ token: SECRET }],
		pages: new Map([["token", SECRET]]),
		link: `/?token=${SECRET}`,
	});
	const value = make();
	forLog(value);
	assert.deepEqual(value, make(), "the customer still has to log in with this");
	const frozen = Object.freeze({ id: 5, password: SECRET });
	check(frozen, "5");
});

test("numbers, dates and empty places can be read", () => {
	const day = new Date("2026-12-03T10:00:00Z");
	check({ day, id: 9007199254740993n, stock: 0 }, "2026-12-03T10:00:00.000Z", "9007199254740993");
	check({ price: Number.NaN, weight: -Infinity }, "NaN", "-Infinity");
	check({ paid: true, sent: false }, "true", "false");
	check({ coupon: undefined, paid: null, bad: new Date("no") }, "coupon", "paid");
	for (const value of [undefined, null, true, "", [], new Map(), new Date("no")]) check(value);
	check(12, "12");
	check(12n, "12");
});

test("a long list and a long text are there to the end", () => {
	check(
		Array.from({ length: 150 }, (_, at) => `parcel ${at}`),
		"parcel 0",
		"parcel 101",
		"parcel 149",
	);
	check(`${"tulips ".repeat(2000)}and one rose`, "and one rose");
});
