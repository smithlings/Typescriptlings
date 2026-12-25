// With gRPC, the contract comes first and stands in a .proto file. A program makes
// TypeScript from it, for the server and for the client: open tides.proto, and then
// `Tide` and `TideService` in tides_pb.ts. The client calls a method, not an address:
//
//	const client = createClient(ClockService, transport);  // transport: the way to the server
//	const { hour } = await client.getTime({ city: "Bonn" });
//
//	// router: takes the methods of the server
//	router.service(ClockService, { getTime: async ({ city }) => ({ hour: hourIn(city) }) });
//
// The server answers with a plain object. It has undefined and never null, and an int64
// needs `BigInt(...)`. "`$typeName` is missing" means that a field has the wrong type.
// A field that nobody sets does not travel: the client reads 0, "" or the first value of
// an enum, as if somebody had set it. Only an `optional` field is undefined then.
//
// Done when: `tideRoutes` serves the `TideService`, and `describeTide` asks it:
//  - The answer has all that the `Reading` of the harbour has.
//  - The text is "Husum: 0 cm, rising, next high tide -5 cm", or "falling".
//  - Without a forecast it ends after the trend, and with a `Trend` that the client
//    does not know, it says "trend unknown" there.
import { type ConnectRouter, createClient, type Transport } from "@connectrpc/connect";
import { TideService, Trend } from "./tides_pb.ts";

/** What the instrument in the harbour delivers. */
export interface Reading {
	centimetres: number;
	nextHigh: number | null;
	trend: "rising" | "falling";
	at: Date;
}

/** The server. */
export function tideRoutes(read: (harbour: string) => Promise<Reading>) {
	return (router: ConnectRouter): void => {
		router.service(TideService, {
			async getTide({ harbour }) {
				const { centimetres, nextHigh, trend, at } = await read(harbour);
				return {
					centimetres,
					nextHighCentimetres: nextHigh ?? undefined,
					trend: trend === "rising" ? Trend.RISING : Trend.FALLING,
					measuredAt: BigInt(at.getTime()),
				};
			},
		});
	};
}

/** The client. */
export async function describeTide(transport: Transport, harbour: string): Promise<string> {
	const tide = await createClient(TideService, transport).getTide({ harbour });
	const trend = tide.trend === Trend.RISING ? "rising" : tide.trend === Trend.FALLING ? "falling" : "trend unknown";
	const next = tide.nextHighCentimetres;
	return `${harbour}: ${tide.centimetres} cm, ${trend}${next === undefined ? "" : `, next high tide ${next} cm`}`;
}
