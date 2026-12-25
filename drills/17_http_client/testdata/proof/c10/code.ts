async function orderRoses(post: (body: string) => Promise<Response>, reference: string, roses: number): Promise<boolean> {
	const body = JSON.stringify({ reference, roses });
	let cause: unknown;
	for (let attempt = 0; attempt < 3; attempt++) {
		try {
			const response = await post(body);
			return response.ok;
		} catch (err) {
			cause = err;
		}
	}
	throw new Error(`order ${reference} got no answer`, { cause });
}

export { orderRoses };
