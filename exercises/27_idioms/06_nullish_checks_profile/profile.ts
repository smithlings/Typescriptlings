// I AM NOT DONE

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
	const name = typeof profile.nickname === "undefined" ? profile.name : profile.nickname;
	return `Hello, ${name}`;
}

export function shippingCity(profile: Profile): string {
	if (profile.address === null || profile.address === undefined) return "unknown";
	if (profile.address.city === null) return "unknown";
	return `${profile.address.city}`;
}
