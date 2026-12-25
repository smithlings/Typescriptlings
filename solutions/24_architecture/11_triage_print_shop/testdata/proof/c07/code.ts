interface Quote {
	cents: number;
	days: number;
}

function getQuote(price: (pages: number) => Quote, pages: number): Response {
	return Response.json(price(pages));
}

export { getQuote };
