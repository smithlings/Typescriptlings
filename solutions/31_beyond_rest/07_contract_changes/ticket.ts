// A message travels as pairs of a number and a value. The names stay at home:
//
//	message Room { string name = 1; int32 beds = 2; }     1: "Blue", 2: 3
//
// So the number says what a field is, and a new name for it changes nothing in the
// bytes. A reader skips a number that it does not know, and a number that is not there
// reads as 0, "" or, if the field is `optional`, undefined. That is how programs with an
// old and a new contract can talk. It goes wrong when a number gets a new meaning or a type
// that is written differently. `reserved 5; reserved "beds";` keeps both from being used again.
//
// The app of the opera sells tickets, and OLD_CONTRACT is in thousands of phones. In
// `CONTRACT` a colleague has put the price in whole cents, the gate, "place" for "seat",
// and no holder. Old phones now show a price of 1250 euros, and a holder called "B".
//
// Done when: `CONTRACT` and `ticketFields` serve the old app and the new one:
//  - `Ticket` has `id`, `place`, `price_cents` (an int32), and a `gate` that is undefined
//    when the `Sale` has none. It has no `holder`.
//  - The old app, with `OLD_CONTRACT`, still shows id, seat and price in euros; holder is "".
//  - The new app reads what the old server has written. The price in cents is 0 there.
//  - Nobody can use the number or the name of the holder again.

/** This one is out there and cannot change. */
export const OLD_CONTRACT = `
syntax = "proto3";

message Ticket {
  string id = 1;
  string seat = 2;
  double price = 3; // in euros
  string holder = 4;
}
`;

export const CONTRACT = `
syntax = "proto3";

message Ticket {
  string id = 1;
  string place = 2;
  double price = 3; // in euros, for apps that do not know price_cents
  reserved 4;
  reserved "holder";
  int32 price_cents = 5;
  optional string gate = 6;
}
`;

export interface Sale {
	id: string;
	place: string;
	cents: number;
	gate: string | undefined;
}

/** The fields that the new server puts into a Ticket, with their names in CONTRACT. */
export function ticketFields(sale: Sale): Record<string, unknown> {
	return { id: sale.id, place: sale.place, price: sale.cents / 100, price_cents: sale.cents, gate: sale.gate };
}
