// Sound: other numbers, both reserved lines at the end, and the old price has a new name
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
  double old_euros = 3; // in euros, for apps that do not know price_cents
  int32 price_cents = 11;
  optional string gate = 10;
  reserved 4, 7 to 9;
  reserved "holder", "price";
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
	return { id: sale.id, place: sale.place, old_euros: sale.cents / 100, price_cents: sale.cents, gate: sale.gate };
}
