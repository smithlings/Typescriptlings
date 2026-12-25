function shares(rentCents: number, flatmates: readonly string[]): Map<string, number> {
	const share = Math.round(rentCents / flatmates.length);
	const out = new Map<string, number>();
	for (const name of flatmates) out.set(name, share);
	return out;
}

export { shares };
