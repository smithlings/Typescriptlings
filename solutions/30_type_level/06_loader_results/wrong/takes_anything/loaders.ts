// Wrong: the pattern takes unknown arguments, and a loader that wants a text does not match it
// Caught by: the page gets what each loader gives
/** Fetches one part of a page. Some answer at once, others with a promise. */
export type Load = (id: string) => unknown;

/** A part that the page can do without. */
export interface Optional {
	load: Load;
	fallback: unknown;
}

export type Loaders = Record<string, Load | Optional>;

type Part<One> = One extends { load: (id: string) => infer Result; fallback: infer Fallback }
	? Awaited<Result> | Fallback
	: One extends (...args: unknown[]) => infer Result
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
	const parts = await Promise.all(Object.entries(loaders).map(async ([name, loader]) => [name, await run(loader, id)] as const));
	return Object.fromEntries(parts) as PageData<L>;
}
