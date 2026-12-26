export function normalize(label: string): string {
	return label.trim().toLowerCase().replaceAll(/\s+/g, "-");
}
