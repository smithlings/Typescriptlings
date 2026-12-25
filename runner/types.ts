// Checks on the types a learner writes, for use in an exercise's tests. They
// use the compiler's own API, so comments and strings never count as code, and
// nothing is written to disk.
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join, posix as posixPath, relative, sep } from "node:path";
import { computeLineStarts, createScanner, getLeadingCommentRanges, type Node, type SourceFile, SyntaxKind } from "typescript/ast";
import { createFileSystemLayer } from "typescript/fs";
import { API, flattenDiagnosticMessage } from "typescript/sync";
import { filesUnder, isTest, NOT_SOURCE, ROOT } from "./paths.ts";
import { lines } from "./text.ts";

const posix = (path: string): string => path.replaceAll(sep, "/");

type Escape = "any" | "cast" | "nonNull" | "directive" | "import";

const SAYS: Record<Escape, string> = {
	any: "switches the type checker off",
	cast: "asks the compiler to believe you instead of checking",
	nonNull: "says that a value is there without looking",
	directive: "hides the compiler's message instead of answering it",
	import: "brings in a file that this check does not read",
};

interface Found {
	kind: Escape;
	line: number;
	code: string;
	/** The names of the declarations around it, outermost first, joined by dots. */
	place: string;
}

export interface EscapeOptions {
	/** Why it matters in this exercise. Ends the sentence "..., and here ". */
	why: string;
	/** The files to read, relative to the exercise; every .ts, .mts and .cts file that is not a test when left out. They may import only each other. */
	files?: readonly string[];
	/** One place that may hold one escape of this kind, such as { cast: "parseEmail" } or { cast: "Email.parse" }. */
	allow?: Partial<Record<Exclude<Escape, "directive" | "import">, string>>;
	/** Accept @ts-expect-error, for a file of type tests. */
	expectErrors?: boolean;
}

/**
 * Fails when the learner's files silence the compiler: `any`, a type assertion
 * other than `as const`, a `!` that claims a value is there, a @ts- comment
 * that hides an error, or an import of a file that is not read here, where any
 * of these could stand. The guide lists what it does not see.
 */
export async function assertNoEscapes(dir: string, { why, files, allow = {}, expectErrors = false }: EscapeOptions): Promise<void> {
	const all = (await filesUnder(dir)).filter((f) => /\.[mc]?ts$/.test(f) && !isTest(f) && !f.split("/").some((p) => NOT_SOURCE.has(p)));
	const wanted = files ?? all;
	assert.ok(wanted.length > 0, `no files to check in ${dir}`);
	const read = new Set(wanted.map((f) => posixPath.normalize(f)));
	const api = new API({ cwd: dir });
	try {
		for (const file of wanted) {
			// The compiler drops a byte-order mark as well.
			const text = (await readFile(join(dir, file), "utf8")).replace(/^\uFEFF/, "");
			const used = new Set<Escape>();
			const isRead = (path: string): boolean => read.has(posixPath.join(posixPath.dirname(file), path));
			const { sourceFile } = api.createSourceFile(posix(join(dir, file)), text);
			const refused = escapes(sourceFile, text, expectErrors, isRead).filter((f) => {
				const place = f.kind === "directive" || f.kind === "import" ? undefined : allow[f.kind];
				if (place === undefined || used.has(f.kind) || !`.${f.place}.`.includes(`.${place}.`)) return true;
				used.add(f.kind);
				return false;
			});
			const [first, ...rest] = refused;
			if (first === undefined) continue;
			const more = [...new Set(rest.map((f) => f.line))].filter((n) => n !== first.line);
			const also = more.length === 0 ? "" : ` (see also line ${more.join(", ")})`;
			assert.fail(`${file} line ${first.line}${also}: \`${first.code}\` ${SAYS[first.kind]}, and here ${why}`);
		}
	} finally {
		api.close();
	}
}

function escapes(source: SourceFile, text: string, expectErrors: boolean, isRead: (path: string) => boolean): Found[] {
	const starts = computeLineStarts(text);
	const lineAt = (pos: number): number => starts.findLastIndex((start) => start <= pos) + 1;
	const found: Found[] = [];
	const add = (kind: Escape, at: number, [pos, end]: [number, number], place = ""): void => {
		const code = text.slice(pos, end).replace(/\s+/g, " ").trim();
		found.push({ kind, line: lineAt(at), code: code.length > 60 ? `${code.slice(0, 57)}...` : code, place });
	};

	// Strings, templates and regular expressions can look like comments, so the scan below must not see inside them.
	let code = text;
	const visit = (node: Node, names: readonly string[]): void => {
		const start = node.getStart(source);
		const place = names.join(".");
		if (LITERALS.has(node.kind)) {
			code = code.slice(0, start) + text.slice(start, node.end).replace(/[^\r\n]/g, " ") + code.slice(node.end);
		} else if (node.kind === SyntaxKind.AnyKeyword) {
			add("any", start, [node.parent.getStart(source), node.parent.end], place);
		} else if (isAssertion(node) && !isConst(node, text) && !isInsideAssertion(node)) {
			add("cast", (node as Node & { type: Node }).type.getStart(source), [start, node.end], place);
		} else if (node.kind === SyntaxKind.NonNullExpression) {
			add("nonNull", node.end - 1, [start, node.end], place);
		} else if (hasDefiniteMark(node)) {
			add("nonNull", start, [start, node.end], place);
		}
		const from = importedBy(node);
		if (from !== undefined && !(isText(from) && isKnown(from.text, isRead))) add("import", from.getStart(source), [start, node.end]);
		const name = nameOf(node, source);
		const inner = name === undefined ? names : [...names, name];
		node.forEachChild((child) => {
			visit(child, inner);
		});
	};
	visit(source, []);

	const scanner = createScanner(true, undefined, code);
	while (scanner.scan() !== SyntaxKind.EndOfFile);
	for (const { range } of scanner.getCommentDirectives() ?? []) {
		if (expectErrors && /^\W*@ts-expect-error/.test(text.slice(range.pos, range.end))) continue;
		add("directive", range.pos, [range.pos, range.end]);
	}
	const head = /^(?:#!.*)?/.exec(text)![0].length;
	for (const { pos, end } of getLeadingCommentRanges(text, head) ?? []) {
		const comment = text.slice(pos, end);
		// Unlike the other two, this one works in any case.
		if (/^\/\/\/?\s*@ts-nocheck\b/i.test(comment)) add("directive", pos, [pos, end]);
		const path = /^\/\/\/\s*<reference\s[^>]*?\bpath\s*=\s*(["'])(.*?)\1/i.exec(comment)?.[2];
		if (path !== undefined && !isRead(path)) add("import", pos, [pos, end]);
	}
	return found.sort((a, b) => a.line - b.line);
}

/** The part of an import that names the module: a statement, `export ... from`, `import(...)`, `import("...").T` or `import x = require(...)`. */
function importedBy(node: Node): Node | undefined {
	const { moduleSpecifier, argument, expression } = node as Node & Partial<Record<"moduleSpecifier" | "argument" | "expression", Node>>;
	switch (node.kind) {
		case SyntaxKind.ImportDeclaration:
		case SyntaxKind.ExportDeclaration:
			return moduleSpecifier;
		case SyntaxKind.ImportType:
			return (argument as Node & { literal?: Node }).literal;
		case SyntaxKind.ExternalModuleReference:
			return expression;
		case SyntaxKind.CallExpression:
			return expression?.kind === SyntaxKind.ImportKeyword ? (node as Node & { arguments: readonly Node[] }).arguments[0] : undefined;
		default:
			return undefined;
	}
}

const isText = (node: Node): node is Node & { text: string } =>
	node.kind === SyntaxKind.StringLiteral || node.kind === SyntaxKind.NoSubstitutionTemplateLiteral;

/** Whether a module is a package, data, or a file that is read here. */
function isKnown(module: string, isRead: (path: string) => boolean): boolean {
	if (module.endsWith(".json")) return true;
	if (/^(?:\/|#|file:|[a-z]:)/i.test(module)) return false;
	return !module.startsWith(".") || isRead(module);
}

const LITERALS = new Set([
	SyntaxKind.StringLiteral,
	SyntaxKind.NoSubstitutionTemplateLiteral,
	SyntaxKind.TemplateHead,
	SyntaxKind.TemplateMiddle,
	SyntaxKind.TemplateTail,
	SyntaxKind.RegularExpressionLiteral,
]);

const isAssertion = (node: Node): boolean => node.kind === SyntaxKind.AsExpression || node.kind === SyntaxKind.TypeAssertionExpression;

function isConst(node: Node, text: string): boolean {
	const { type } = node as Node & { type: Node };
	return text.slice(type.pos, type.end).trim() === "const";
}

/** Whether node is the inner half of `x as unknown as T`, which counts once. */
function isInsideAssertion(node: Node): boolean {
	let outer = node.parent;
	while (outer.kind === SyntaxKind.ParenthesizedExpression) outer = outer.parent;
	return isAssertion(outer);
}

/** Whether node declares `let x!: T` or a field `x!: T`. */
const hasDefiniteMark = (node: Node): boolean =>
	(node as Node & { exclamationToken?: Node }).exclamationToken !== undefined ||
	(node as Node & { postfixToken?: Node }).postfixToken?.kind === SyntaxKind.ExclamationToken;

const NAMED = new Set([
	SyntaxKind.FunctionDeclaration,
	SyntaxKind.FunctionExpression,
	SyntaxKind.VariableDeclaration,
	SyntaxKind.ClassDeclaration,
	SyntaxKind.MethodDeclaration,
	SyntaxKind.PropertyDeclaration,
	SyntaxKind.PropertyAssignment,
	SyntaxKind.TypeAliasDeclaration,
	SyntaxKind.InterfaceDeclaration,
]);

function nameOf(node: Node, source: SourceFile): string | undefined {
	return NAMED.has(node.kind) ? (node as Node & { name?: Node }).name?.getText(source) : undefined;
}

/** A word the message must have, or a list of which one is enough. */
export type Word = string | readonly string[];

/** A small file that uses the learner's code, as another module in the same directory. */
export type Caller =
	| { accepts: string; why?: string }
	| {
			refuses: string;
			/** The code the compiler has to complain about: a part of refuses that occurs once. */
			at: string;
			/** Words the message has to contain, whole and in any case. */
			says?: readonly Word[];
			/** Words the message must not contain. */
			not?: readonly string[];
			why?: string;
	  };

interface Problem {
	/** 1-based. */
	line: number;
	text: string;
}

/**
 * Type-checks each caller against the files in dir, with this repo's compiler
 * settings. An accepted one has no error at all; a refused one has an error on
 * the lines of `at` and nowhere else.
 */
export async function assertCallers(dir: string, callers: readonly Caller[]): Promise<void> {
	assert.ok(callers.length > 0, "no callers to check");
	const codes = callers.map((c) => ("accepts" in c ? c.accepts : c.refuses));
	const names = codes.map((_, i) => `caller-${i + 1}.ts`);
	const files = new Map(names.map((name, i) => [name, codes[i]!]));
	const problems = typeProblems(dir, [{ files, check: names }])[0]!;
	callers.forEach((caller, i) => {
		judgeCaller(caller, problems.get(names[i]!)!);
	});
}

function judgeCaller(caller: Caller, problems: readonly Problem[]): void {
	const why = caller.why === undefined ? "" : `${caller.why}\n`;
	const heard = problems.map((p) => `line ${p.line}: ${p.text}`).join("\n");
	if ("accepts" in caller) {
		assert.ok(
			problems.length === 0,
			`this should compile, and it does not:\n${indented(caller.accepts)}\n${why}The compiler says:\n${heard}`,
		);
		return;
	}
	const { refuses, at, says = [], not = [] } = caller;
	const start = refuses.indexOf(at);
	assert.ok(at !== "" && start >= 0 && refuses.indexOf(at, start + 1) < 0, `\`${at}\` must occur exactly once in the caller:\n${refuses}`);
	const first = lines(refuses.slice(0, start + 1)).length;
	const last = first + lines(at).length - 1;
	const code = indented(refuses);
	assert.ok(problems.length > 0, `this is a mistake, and it compiles:\n${code}\n${why}The compiler should refuse \`${at}\``);
	const elsewhere = problems.some((p) => p.line < first || p.line > last);
	assert.ok(!elsewhere, `the compiler should refuse only \`${at}\` here:\n${code}\n${why}It says:\n${heard}`);
	const missing = says.find((word) => ![word].flat().some((w) => hasWord(heard, w)));
	if (missing !== undefined) {
		const wanted = [missing].flat().join(" or ");
		assert.fail(
			`the message for \`${at}\` should name ${wanted}, so that a caller sees what to change:\n${code}\n${why}It says:\n${heard}`,
		);
	}
	const unwanted = not.find((w) => hasWord(heard, w));
	assert.ok(unwanted === undefined, `the message for \`${at}\` should not mention ${unwanted}:\n${code}\n${why}It says:\n${heard}`);
}

const indented = (code: string): string =>
	lines(code)
		.map((l) => `    ${l}`)
		.join("\n");

/** Whether text has word on its own, so that `any` is not found in `many`. Spacing and case do not count. */
function hasWord(text: string, word: string): boolean {
	const pattern = RegExp.escape(word.trim()).replace(/(?:\\x20|\s)+/g, "\\s+");
	return new RegExp(`(?<![\\w$])${pattern}(?![\\w$])`, "i").test(text);
}

/**
 * Type-checks the learner's file of type tests once against each file in
 * dir/mutants/, put in the place of target. Each mutant is a version of target
 * with one wrong type, so good type tests do not compile with any of them. The
 * mutant's first line is a comment naming what is wrong. A mutant can import
 * packages, but no files.
 */
export async function assertTypesCatchMutants(dir: string, testFile: string, target: string): Promise<void> {
	const mutants = (await readdir(join(dir, "mutants"))).filter((f) => f.endsWith(".ts")).sort();
	assert.ok(mutants.length > 0, "no mutants to grade against");
	const texts = await Promise.all(mutants.map((m) => readFile(join(dir, "mutants", m), "utf8")));
	const check = [testFile, target];
	const results = typeProblems(dir, [{ files: new Map(), check }, ...texts.map((text) => ({ files: new Map([[target, text]]), check }))]);
	const [right, ...wrong] = results.map((r) => ({ tests: r.get(testFile)!, target: r.get(target)! }));
	const heard = right!.tests.map((p) => `line ${p.line}: ${p.text}`).join("\n");
	assert.ok(right!.tests.length === 0, `your type tests in ${testFile} refuse ${target}, which is right:\n${heard}`);
	wrong.forEach((result, i) => {
		assert.ok(result.target.length === 0, `mutants/${mutants[i]} does not compile by itself: ${result.target[0]?.text}`);
		const bug = lines(texts[i]!)[0]!.replace(/^\/\/\s*/, "");
		assert.ok(result.tests.length > 0, `your type tests in ${testFile} still compile when ${target} has this mistake: ${bug}`);
	});
}

/** One program: files to add to dir or put over those there, and the files whose errors matter. */
interface Version {
	files: ReadonlyMap<string, string>;
	check: readonly string[];
}

/** The type errors in the checked files of each version, by file. */
function typeProblems(dir: string, versions: readonly Version[]): Map<string, Problem[]>[] {
	const path = (file: string): string => posix(join(dir, file));
	const config = path("tsconfig.types.json");
	const api = new API({ cwd: dir });
	try {
		return versions.map(({ files, check }) => {
			const settings = JSON.stringify({
				extends: posix(join(ROOT, "tsconfig.json")),
				// A caller may store a result only to give it a type.
				compilerOptions: { noUnusedLocals: false, noUnusedParameters: false },
				files: check,
				include: [],
			});
			const layer = [...files].map(([file, text]) => [path(file), text] as const);
			const snapshot = api.createSnapshot({
				fileSystem: createFileSystemLayer([[config, settings], ...layer]),
				openProjects: [config],
			});
			const program = snapshot.getConfiguredProject(config)?.program;
			assert.ok(program !== undefined, `the compiler did not open ${relative(ROOT, dir)}`);
			const found = new Map(
				check.map((file) => {
					const all = [...program.getSyntacticDiagnostics(path(file)), ...program.getSemanticDiagnostics(path(file))];
					return [file, all.map((d) => ({ line: (d.startPosition?.line ?? 0) + 1, text: flattenDiagnosticMessage(d, "\n") }))];
				}),
			);
			snapshot.dispose();
			return found;
		});
	} finally {
		api.close();
	}
}
