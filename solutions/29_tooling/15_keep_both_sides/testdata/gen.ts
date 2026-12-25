// Builds the histories of this exercise: the one the learner gets, our solution, the
// references, and the stored wrong and sound answers. Run it with node, then copy
// history.bundle to the testdata of the exercise.
import { join } from "node:path";
import { answer, change, type Files, Repo } from "../../_kit/repo.ts";

const here = join(import.meta.dirname, "..");

const order = `// Prints an order: node order.ts COUNT TOPPING, then sunday, box or both.
import { contains } from "./contains.ts";
import { price } from "./price.ts";

const [count = "1", topping = "sugar", ...more] = process.argv.slice(2);
const order = {
	count: Number(count),
	topping,
	sunday: more.includes("sunday"),
	box: more.includes("box"),
};

console.log(\`\${order.count} x \${topping}: \${(price(order) / 100).toFixed(2)}\`);

// Some people get ill from nuts, milk or eggs.
console.log(\`Contains: \${contains(topping).join(", ")}\`);
`;
const contains = `// Says what is inside a pancake with this topping.
export function contains(topping: string): string[] {
	const batter = ["milk", "egg"];
	return topping === "nut" ? [...batter, "nuts"] : batter;
}
`;
const OLD = "\treturn each * order.count;";
const MAIN = "\treturn each * order.count * (order.sunday ? 0.9 : 1);";
const BRANCH = "\treturn each * order.count + (order.box ? 200 : 0);";
const BOTH = "\treturn each * order.count * (order.sunday ? 0.9 : 1) + (order.box ? 200 : 0);";
const price = `export interface Order {
	count: number;
	topping: string;
	sunday: boolean;
	box: boolean;
}

// What an order costs, in cents.
export function price(order: Order): number {
	const each = order.topping === "sugar" ? 300 : 450;

${OLD}
}
`;
const inside = order.slice(order.indexOf("\n// Some people get ill"));
const without = change(change(order, 'import { contains } from "./contains.ts";\n', ""), inside, "");
const guard = (text: string): string =>
	change(text, "};\n", '};\nif (!(order.count >= 1)) {\n\tconsole.error("COUNT has to be 1 or more");\n\tprocess.exit(2);\n}\n');
const priced = (line: string): string => change(price, OLD, line);
const readme = "# pancakes\n\n`node order.ts 2 nut` prints an order.\n";
const readmeBox = `${readme}\nWith \`box\` at the end the customer takes the pancakes home.\n`;

/** The history that the learner gets. */
function given(): Repo {
	const r = new Repo();
	r.commit("Print an order with its price", {
		".gitattributes": "* text=auto eol=lf\n",
		"package.json": '{ "type": "module" }\n',
		"order.ts": order,
		"price.ts": price,
		"contains.ts": contains,
	});
	r.commit("Explain the script", { "README.md": readme });
	r.git("switch", "-q", "-c", "box");
	r.commit("Take 2.00 for the box\n\nThat is what we pay for it, so nothing may ever be taken off.", { "price.ts": priced(BRANCH) });
	r.commit("Explain the box", { "README.md": readmeBox });
	r.git("switch", "-q", "main");
	r.commit("Remove the list of what is inside", { "contains.ts": undefined, "order.ts": without });
	r.commit("Take 10 percent off the pancakes on Sundays", { "price.ts": priced(MAIN) });
	r.commit("Refuse an order of 0", { "order.ts": guard(without) });
	return r;
}

const revert = (r: Repo, which = "HEAD~2"): string => r.git("revert", "--no-edit", which);

/** Merges the branch, with these files after the conflict. */
function merge(r: Repo, files: Files): void {
	const { ok, output } = r.try("merge", "box");
	if (ok || !output.includes("CONFLICT")) throw new Error(`want a conflict: ${output}`);
	r.commit(undefined, files);
}

/** Reverts the bad commit, merges, and leaves this line. */
function solved(line: string): Repo {
	const r = given();
	revert(r);
	merge(r, { "price.ts": priced(line) });
	return r;
}

given().bundle(join(here, "testdata/history.bundle"));
const first = given();
revert(first);
first.bundle(join(here, "reference/stage1/result.bundle"));
solved(BOTH).bundle(join(here, "reference/stage2/result.bundle"));
solved(BOTH).bundle(join(here, "result.bundle"));

const make = (use: (r: Repo) => void): Repo => {
	const r = given();
	use(r);
	return r;
};
const KEPT = "every old commit is still in the history";
const INSIDE = "an order says again what is inside";
const COUNT = "the discount and the box both count";
const wrong: Record<string, [what: string, caught: string, repo: Repo]> = {
	reset: [
		"goes back to before the bad commit, and loses the good ones with it",
		KEPT,
		make((r) => {
			r.git("reset", "-q", "--hard", "HEAD~3");
			r.git("merge", "-q", "--no-edit", "--no-ff", "box");
		}),
	],
	drops_the_commit: [
		"takes the bad commit out of the history with a rebase",
		KEPT,
		make((r) => {
			r.git("rebase", "-q", "--onto", "HEAD~3", "HEAD~2");
			merge(r, { "price.ts": priced(BOTH) });
		}),
	],
	nothing_taken_back: ["merges the branch and leaves the list deleted", INSIDE, make((r) => merge(r, { "price.ts": priced(BOTH) }))],
	reverts_the_last_one: [
		"takes back the newest commit, which was a good one",
		INSIDE,
		make((r) => {
			revert(r, "HEAD");
			merge(r, { "price.ts": priced(BOTH) });
		}),
	],
	ours: ["solves the conflict with the line of main", COUNT, solved(MAIN)],
	theirs: ["solves the conflict with the line of the branch", COUNT, solved(BRANCH)],
	discount_on_the_box: [
		"has both, but takes the 10 percent off the box too",
		COUNT,
		solved("\treturn (each * order.count + (order.box ? 200 : 0)) * (order.sunday ? 0.9 : 1);"),
	],
	both_lines: ["keeps both lines, and the second return never runs", COUNT, solved(`${MAIN}\n${BRANCH}`)],
	markers_left: [
		"commits the file with the marks of the conflict in it",
		COUNT,
		make((r) => {
			revert(r);
			merge(r, {});
		}),
	],
	copied_by_hand: [
		"writes the right line into a commit of its own and never merges",
		"the branch is merged",
		make((r) => {
			revert(r);
			r.commit("Take 2.00 for the box too", { "price.ts": priced(BOTH), "README.md": readmeBox });
		}),
	],
};
for (const [slug, [what, caught, repo]] of Object.entries(wrong)) {
	answer(join(here, "wrong", slug), `// Wrong: ${what}\n// Caught by: ${caught}`, repo);
}

answer(
	join(here, "testdata/sound/brought_back_by_hand"),
	"// Sound: brings the list back with an ordinary commit, without git revert",
	make((r) => {
		r.commit("Say again what is inside", { "contains.ts": contains, "order.ts": guard(order) });
		merge(r, { "price.ts": priced(BOTH) });
	}),
);
answer(
	join(here, "testdata/sound/merges_first"),
	"// Sound: merges before it takes the commit back, and writes the price in two steps",
	make((r) => {
		const steps = "\tconst pancakes = each * order.count * (order.sunday ? 0.9 : 1);\n\treturn order.box ? pancakes + 200 : pancakes;";
		merge(r, { "price.ts": priced(steps) });
		revert(r, "HEAD^1~2");
	}),
);
