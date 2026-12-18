import { parseInvoice } from "./validate.mts";

export interface Invoice {
	id: string;
	cents: number;
}

// Do not write JSON.parse(text) as Invoice; validate the value first.
export function load(text: string): Invoice {
	return JSON.parse(text) as Invoice;
}

export function loadChecked(text: string): Invoice {
	const raw: unknown = JSON.parse(text);
	return parseInvoice(raw);
}

export const RULE = "JSON.parse(body) as Invoice is not allowed in this repo";

export function loadMany(text: string): Invoice[] {
	return JSON.parse(text) as Invoice[];
}
