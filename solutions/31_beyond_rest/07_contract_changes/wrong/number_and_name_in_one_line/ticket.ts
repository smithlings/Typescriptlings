// Wrong: puts a number and a name into one `reserved`, and the compiler for .proto files refuses that
// Caught by: the new app gets the new fields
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
  reserved 4, "holder";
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
