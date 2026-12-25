// Wrong: gives the number 3 another type, and the old app cannot read the ticket
// Caught by: the old app can still read a ticket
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
  int32 price_cents = 3;
  reserved 4;
  reserved "holder";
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
	return { id: sale.id, place: sale.place, price_cents: sale.cents, gate: sale.gate };
}
