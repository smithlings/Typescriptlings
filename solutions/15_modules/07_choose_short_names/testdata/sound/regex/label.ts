// Sound: a regular expression looks for the last space that leaves room for the mark
export function labelText(name: string): string {
	if (name.length <= 24) return name;
	return `${/^.{1,23}(?= )/s.exec(name)?.[0] ?? name.slice(0, 23)}…`;
}
