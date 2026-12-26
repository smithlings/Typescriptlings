// Wrong: adds 3 onions and 400 g onions together, because it looks only at the name
// Caught by: shop joins g with kg and ml with l, and nothing else
import { formatAmount, type Recipe } from "./recipe.ts";

/** Adds up recipes. What has the same name and the same unit gets one line. */
export class ShoppingList {
	// The amounts are not rounded, or twelve small errors would become a large one.
	readonly #amounts = new Map<string, number>();
	readonly #unmeasured = new Set<string>();

	add(recipe: Recipe, people: number): void {
		for (const { what, hundredths } of recipe.ingredients) {
			if (hundredths === undefined) this.#unmeasured.add(what);
			else this.#amounts.set(this.#unit(what), (this.#amounts.get(this.#unit(what)) ?? 0) + (hundredths * people) / recipe.serves);
		}
	}

	/** The key of an ingredient: the first one with this name decides about the unit. */
	#unit(what: string): string {
		const name = what.replace(/^(g|ml) /, "");
		return [...this.#amounts.keys()].find((k) => k.replace(/^(g|ml) /, "") === name) ?? what;
	}

	lines(): string[] {
		return [...[...this.#amounts].map(([what, h]) => `${formatAmount(h)} ${what}`), ...this.#unmeasured];
	}
}
