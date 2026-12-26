function degrees(celsius: number): string {
	const language = process.env.REPORT_LANGUAGE!;
	const text = new Intl.NumberFormat(language, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(celsius);
	return `${text} °C`;
}

export { degrees };
