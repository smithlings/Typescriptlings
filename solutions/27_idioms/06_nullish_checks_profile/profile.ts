// Data from JSON and databases uses null for "no value", and TypeScript
// uses undefined for a missing key, so one field can be either. Checks
// written one at a time (=== undefined here, === null there, typeof x ===
// "undefined" somewhere else) each cover half of that, and the half they
// miss prints as "null" or "undefined" in a template string. TypeScript
// code treats both as one case, with one operator for "or else".
//
//	const label = tag?.label ?? "untitled";
//
// Done when: `greeting` and `shippingCity` handle every `Profile` the API
// sends, and profile.ts checks for missing values one way.
/** A customer profile as the accounts API returns it. */
export interface Profile {
	readonly name: string;
	readonly nickname?: string | null;
	readonly address?: { readonly city?: string | null } | null;
}

export function greeting(profile: Profile): string {
	return `Hello, ${profile.nickname ?? profile.name}`;
}

export function shippingCity(profile: Profile): string {
	return profile.address?.city ?? "unknown";
}
