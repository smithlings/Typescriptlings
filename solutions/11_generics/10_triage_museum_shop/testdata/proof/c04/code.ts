function remember<K, V>(ask: (key: K) => Promise<V>): (key: K) => Promise<V> {
	const answers = new Map<K, Promise<V>>();
	return (key) => {
		const known = answers.get(key);
		if (known !== undefined) return known;
		const answer = ask(key);
		answers.set(key, answer);
		return answer;
	};
}

function shopPrices(askSupplier: (item: { article: string; size: string }) => Promise<number>) {
	const known = remember(askSupplier);
	return { price: (article: string, size: string) => known({ article, size }) };
}

export { remember, shopPrices };
