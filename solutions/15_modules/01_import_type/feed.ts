import { opened } from "./connections.ts";

/** What one unit of a currency is worth in another. */
export interface Rate {
	to: string;
	value: number;
}

// Connects as soon as the module loads, so the first rate is there early.
opened.push("wss://rates.example.com");

export function subscribe(onRate: (rate: Rate) => void): void {
	onRate({ to: "USD", value: 1.1 });
}
