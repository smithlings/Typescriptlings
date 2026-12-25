export function today(): string {
	return new Date(Date.now() + 3_600_000).toISOString().slice(0, 10);
}
