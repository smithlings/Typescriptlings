// I AM NOT DONE

// When something goes wrong in a web shop, the program writes down what it had in its
// hands at that moment: an order, a request, an error, a list of open pages. The support team
// reads that and helps the customer. Last week somebody found a customer's password in there.
// The shop wants:
//
// "Log whatever helps, but never a password or a token, wherever it hides."
//
// Done when: `forLog` makes a text of any such value, without the secrets and with all the rest.
// - The value is a text, a number, a bigint, true, false, null, undefined, a Date or a URL, or it
//   holds such values: an object with fields, a list, a Map, a Set or an Error. It is up to a
//   hundred levels deep, and an object can lead back to itself.
// - A secret belongs to a name that contains "password" or "token", in small or capital letters,
//   such as `X-Api-Token`. Names are the names of fields, the keys of a Map, and the parameters of
//   an address: `/cart?lang=de&token=...`, or behind a `#`. If a key is an address with
//   parameters, only those are names. No address lies inside another one, and nothing else in a
//   text is a secret. The shop has no address with a password before the host, no name written
//   like `%74oken`, and no `AggregateError`.
// - Nothing of a secret is in the text, and everything else is: each value in each place, a date
//   as `toISOString` writes it, and of an Error its name, message, fields and cause.
// - The names of the secrets may stay, and how the text looks is up to you. The value does not
//   change, and a date that is not valid does not stop `forLog`.
export function forLog(value: unknown): string {
	return JSON.stringify(value, null, 2);
}
