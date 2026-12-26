// Wrong: takes a forecast of 0 cm for a missing one
// Caught by: no forecast is not a forecast of 0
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
					nextHighCentimetres: nextHigh || undefined,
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
