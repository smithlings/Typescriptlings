// I AM NOT DONE

// Each page of a sports site names its loaders. `loadPage` runs them all at once and
// gives the page one object with the results, under the same names.
//
// On Sunday the page of a team said "undefined points". Somebody had renamed `points`
// to `score`, in the loader and in its type, and no page got a word of warning. Then the
// news were down, `data.news` was the fallback, null, and the page crashed on it.
//
// `infer` gives a name to a part of a type that matches a pattern:
//
//	type Item<T> = T extends readonly (infer One)[] ? One : never; // Item<string[]> is string
//
// Done when: `loadPage` and the type `PageData` work for any set of loaders:
//  - A loader is a function that takes the id of the page, or an object `{ load, fallback }`.
//  - The page gets what each one gives, never a promise, with its exact type. If `load` fails,
//    it gets `fallback`, and the type says that this can happen.
//  - A name that is no loader, and a loader that wants something else than a text, do not compile.
//  - All loaders start at once. If a plain function fails, `loadPage` rejects with its error.
//  - your code has no `any` and no `!`, and at most one `as`, inside `loadPage`.
/** Fetches one part of a page. Some answer at once, others with a promise. */
export type Load = (id: string) => unknown;

/** A part that the page can do without. */
export interface Optional {
	load: Load;
	fallback: unknown;
}

/** Any names. An object whose type is an `interface` does not fit, because others may add fields to it. A `type` does. */
export type Loaders = Record<string, Load | Optional>;

/** What the page gets: one field for each loader. */
export type PageData<L extends Loaders> = Record<keyof L, any>;

export async function loadPage<L extends Loaders>(loaders: L, id: string): Promise<PageData<L>> {
	const parts: Record<string, unknown> = {};
	for (const [name, loader] of Object.entries(loaders)) {
		parts[name] = typeof loader === "function" ? await loader(id) : loader.fallback;
	}
	return parts as PageData<L>;
}
