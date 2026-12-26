class IbanError extends Error {
	override name = "IbanError";
}

class CountryError extends IbanError {
	readonly country: string;
	constructor(country: string) {
		super(`unknown country "${country}"`);
		this.country = country;
	}
}

function parseIban(text: string): string {
	const iban = text.replaceAll(" ", "").toUpperCase();
	if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) throw new IbanError("not an IBAN");
	const country = iban.slice(0, 2);
	if (!["DE", "FR", "NL"].includes(country)) throw new CountryError(country);
	return iban;
}

export { CountryError, IbanError, parseIban };
