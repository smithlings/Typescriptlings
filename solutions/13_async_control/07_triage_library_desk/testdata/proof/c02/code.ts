interface Scanner {
	open(): Promise<void>;
	close(): Promise<void>;
	read(): Promise<string>;
}

async function withScanner<T>(scanner: Scanner, work: (s: Scanner) => Promise<T>): Promise<T> {
	await scanner.open();
	try {
		return work(scanner);
	} finally {
		await scanner.close();
	}
}

export { withScanner, type Scanner };
