function logLine(parcel: string, err: unknown): string {
	return JSON.stringify({ parcel, error: err });
}

export { logLine };
