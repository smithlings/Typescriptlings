import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { plan } from "./plan.ts";
import { currentProgram, type Members, type Program, type Step } from "./servers.ts";

/** A server at work, and which program it has. */
interface Server {
	has: string;
	members: Members;
}

/** What is wrong, and nothing after it is looked at. */
class Broken extends Error {}

/** The hall: its database, the servers, and what each member said last. */
class Hall {
	readonly db = new DatabaseSync(":memory:");
	readonly truth = new Map<number, { number: string | null; by: string }>();
	#calls = 0;
	#numbers = 0;

	constructor() {
		this.db.exec("CREATE TABLE members (id INTEGER PRIMARY KEY, name TEXT NOT NULL, fax TEXT)");
		const now = this.server(currentProgram, "the old program");
		for (let i = 1; i <= 253; i++) this.#add(now, i % 2 === 0 ? null : `0155 ${i}`);
	}

	server(program: Program, has: string): Server {
		return { has, members: this.#try(`${has} starts`, () => program(this.db)) };
	}

	#try<T>(what: string, work: () => T): T {
		try {
			return work();
		} catch (err) {
			throw new Broken(`${what}: ${err instanceof Error ? err.message : String(err)}`, { cause: err });
		}
	}

	#add({ has, members }: Server, number: string | null): number {
		const id = this.#try(`${has} adds a member`, () => members.add("Kim", number));
		this.truth.set(id, { number, by: `${has} added the member with` });
		return id;
	}

	#change({ has, members }: Server, id: number, number: string | null): void {
		this.#try(`${has} changes a number`, () => members.change(id, number));
		this.truth.set(id, { number, by: `${has} changed the number to` });
	}

	/** A number that is higher than all before it, or lower. */
	#next(way: "up" | "down"): string {
		const n = ++this.#numbers;
		return way === "up" ? `0160 ${1000 + n}` : `0150 ${9999 - n}`;
	}

	/** Each server adds, changes and clears, and then all of them read every member. */
	work(servers: Server[]): void {
		this.read(servers);
		for (const server of servers) {
			const call = ++this.#calls;
			// Members from the beginning, from the end of the old ones, and new ones.
			this.#change(server, call, this.#next(call % 4 < 2 ? "up" : "down"));
			this.#change(server, 254 - call, call % 2 === 0 ? this.#next("up") : null);
			this.#change(server, this.#add(server, this.#next("up")), null);
			this.#change(server, this.#add(server, null), this.#next("up"));
			this.#add(server, this.#next("down"));
			this.#add(server, null);
		}
		// One changes what another one wrote.
		for (const server of servers) {
			for (const other of servers) {
				this.#change(server, this.#add(other, this.#next("up")), this.#next("up"));
				this.#change(server, this.#add(other, this.#next("up")), this.#next("down"));
				this.#change(server, this.#add(other, this.#next("up")), null);
			}
		}
		this.read(servers);
	}

	read(servers: Server[]): void {
		for (const [id, { number, by }] of this.truth) {
			for (const { has, members } of servers) {
				const got = this.#try(`${has} reads a number`, () => members.numberOf(id));
				if (got !== number) throw new Broken(`${by} ${show(number)}, and ${has} reads ${show(got)}`);
			}
		}
	}

	/** One run of an SQL text in a transaction, and how many rows it changed. */
	run(sql: string): number {
		const total = (): number => Number(this.db.prepare("SELECT total_changes() AS n").get()?.n);
		const before = total();
		this.#try("the database refuses it", () => {
			this.db.exec("BEGIN");
			this.db.exec(sql);
			this.db.exec("COMMIT");
		});
		return total() - before;
	}

	/** One run of a single statement. What a trigger does on top is not counted. */
	runOnce(sql: string): number {
		return this.#try("the database refuses it", () => Number(this.db.prepare(sql).run().changes));
	}
}

const show = (number: string | null): string => (number === null ? "null" : `"${number}"`);

function title(step: Step, i: number): string {
	const what = "rollOut" in step ? "rollOut" : "sql" in step ? `sql "${line(step.sql)}"` : `repeat "${line(step.repeat)}"`;
	return `step ${i + 1} of ${plan.length}, ${what}`;
}
const line = (sql: string): string => sql.replace(/\s+/g, " ").trim().slice(0, 120);

/** Goes through the plan while the servers work, and gives the hall as it is at the end. */
function carryOut(): Hall {
	const hall = new Hall();
	let servers = [hall.server(currentProgram, "the old program")];
	hall.work(servers);
	for (const [i, step] of plan.entries()) {
		let when = "";
		try {
			if ("rollOut" in step) {
				when = "in the middle of the roll-out";
				const next = hall.server(step.rollOut, `the program of step ${i + 1}`);
				hall.work([...servers, next]);
				when = "after the roll-out";
				servers = [next];
			} else if ("sql" in step) {
				when = "while it runs";
				const rows = hall.run(step.sql);
				if (rows > 100) throw new Broken(`it changes ${rows} rows at once, and until it is done nobody else can write`);
				when = "after it";
			} else {
				for (let run = 1; ; run++) {
					when = `in run ${run}`;
					const rows = hall.runOnce(step.repeat);
					if (rows > 100) throw new Broken(`it changes ${rows} rows at once, and until it is done nobody else can write`);
					if (rows === 0) break;
					if (run === 50)
						throw new Broken(`it still finds rows to change. This works in between: ${servers.map(({ has }) => has).join(" and ")}`);
					when = `after run ${run}`;
					hall.work(servers);
				}
				when = "after the last run";
			}
			hall.work(servers);
		} catch (err) {
			if (!(err instanceof Broken)) throw err;
			assert.fail(`${title(step, i)}, ${when}:\n${err.message}`);
		}
	}
	return hall;
}

let atTheEnd: Hall | undefined;

test("nobody notices the change, whatever is running", () => {
	atTheEnd = carryOut();
});

test("at the end the column has its new name", () => {
	assert.ok(atTheEnd !== undefined, "the plan did not get to its end, and the test above says why");
	const hall = atTheEnd;
	const columns = hall.db.prepare("SELECT name FROM pragma_table_info('members')").all();
	const names = columns.map((column) => String(column.name));
	assert.ok(names.includes("mobile"), `at the end the table has the columns ${names.join(", ")}, and no mobile`);
	assert.ok(!names.includes("fax"), `at the end the table has the columns ${names.join(", ")}, and fax is still one of them`);
	const wrong = [...hall.truth].filter(([id, { number }]) => {
		const row = hall.db.prepare("SELECT mobile FROM members WHERE id = ?").get(id);
		return row === undefined || row.mobile !== number;
	});
	assert.equal(wrong.length, 0, `${wrong.length} of ${hall.truth.size} members have another number in the column mobile than they gave`);
});
