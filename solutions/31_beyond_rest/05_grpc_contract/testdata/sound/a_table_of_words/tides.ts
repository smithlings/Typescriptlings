// Sound: builds the message with create, and takes the words from a table
import { create } from "@bufbuild/protobuf";
import { type ConnectRouter, createClient, type Transport } from "@connectrpc/connect";
import { TideSchema, TideService, Trend } from "./tides_pb.ts";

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
				const tide = create(TideSchema, {
					centimetres,
					trend: trend === "rising" ? Trend.RISING : Trend.FALLING,
					measuredAt: BigInt(at.getTime()),
				});
				if (nextHigh !== null) tide.nextHighCentimetres = nextHigh;
				return tide;
			},
		});
	};
}

const WORDS = new Map<number, string>([
	[Trend.RISING, "rising"],
	[Trend.FALLING, "falling"],
]);

/** The client. */
export async function describeTide(transport: Transport, harbour: string): Promise<string> {
	const tide = await createClient(TideService, transport).getTide({ harbour });
	const trend = WORDS.get(tide.trend) ?? "trend unknown";
	const next = tide.nextHighCentimetres;
	return `${harbour}: ${tide.centimetres} cm, ${trend}${next === undefined ? "" : `, next high tide ${next} cm`}`;
}
