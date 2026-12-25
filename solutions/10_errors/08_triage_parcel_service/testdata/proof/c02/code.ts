const OUR_LOGO = "<svg><!-- parcel --></svg>";

function logoFor(customer: number, read: (path: string) => string): string {
	try {
		return read(`logos/${customer}.svg`);
	} catch {
		return OUR_LOGO;
	}
}

export { logoFor, OUR_LOGO };
