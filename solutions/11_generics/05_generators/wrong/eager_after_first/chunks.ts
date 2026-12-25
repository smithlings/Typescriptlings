// Wrong: lazy for the first chunk only, then reads the whole source
// Caught by: every later chunk reads only its own part of the source too
export function* chunks<T>(source: Iterable<T>, size: number): Generator<T[]> {
	const it = Iterator.from(source);
	const first: T[] = [];
	while (first.length < size) {
		const step = it.next();
		if (step.done) break;
		first.push(step.value);
	}
	if (first.length > 0) yield first;
	const rest = [...it];
	for (let i = 0; i < rest.length; i += size) yield rest.slice(i, i + size);
}
