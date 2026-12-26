import { formatAmount, type Recipe } from "./recipe.ts";

/** Adds up recipes. What has the same name and the same unit gets one line. */
export class ShoppingList {
	// The amounts are not rounded, or twelve small errors would become a large one.
	readonly #amounts = new Map<string, number>();
	readonly #unmeasured = new Set<string>();

	add(recipe: Recipe, people: number): void {
		for (const { what, hundredths } of recipe.ingredients) {
			if (hundredths === undefined) this.#unmeasured.add(what);
			else this.#amounts.set(what, (this.#amounts.get(what) ?? 0) + (hundredths * people) / recipe.serves);
		}
	}

	lines(): string[] {
		return [...[...this.#amounts].map(([what, h]) => `${formatAmount(h)} ${what}`), ...this.#unmeasured];
	}
}
