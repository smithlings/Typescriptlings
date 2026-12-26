// Sound: waits for every loader before it throws, so nothing is still running when the page shows the error
/** Fetches one part of a page. Some answer at once, others with a promise. */
export type Load = (id: string) => unknown;

/** A part that the page can do without. */
export interface Optional {
	load: Load;
	fallback: unknown;
}

export type Loaders = Record<string, Load | Optional>;

type Part<One> = One extends { load: (id: string) => infer Result; fallback: infer Fallback }
	? Awaited<Result | Fallback>
	: One extends (id: string) => infer Result
		? Awaited<Result>
		: never;

/** What the page gets: one field for each loader. */
export type PageData<L extends Loaders> = { [Name in keyof L]: Part<L[Name]> };

async function run(loader: Load | Optional, id: string): Promise<unknown> {
	if (typeof loader === "function") return loader(id);
	try {
		return await loader.load(id);
	} catch {
		return loader.fallback;
	}
}

export async function loadPage<L extends Loaders>(loaders: L, id: string): Promise<PageData<L>> {
	const names = Object.keys(loaders);
	const results = await Promise.allSettled(Object.values(loaders).map((loader) => run(loader, id)));
	const parts: Record<string, unknown> = {};
	for (const [i, result] of results.entries()) {
		if (result.status === "rejected") throw result.reason;
		parts[names[i] ?? ""] = result.value;
	}
	return parts as PageData<L>;
}
