// Wrong: thinks of a slow server and not of one that is not there
// Caught by: a server that is not there
import { Code, ConnectError, type ConnectRouter, createClient, type Transport } from "@connectrpc/connect";
import { PartService } from "./parts_pb.ts";

export const DEADLINE_MS = 300;

export interface Warehouse {
	/** The cents, or undefined if there is no such part. It can take long, and it stops when the signal aborts. */
	findPrice(partNumber: string, signal: AbortSignal): Promise<number | undefined>;
}

/** The server. */
export function partRoutes(warehouse: Warehouse) {
	return (router: ConnectRouter): void => {
		router.service(PartService, {
			async getPrice({ partNumber }, ctx) {
				const cents = await warehouse.findPrice(partNumber, ctx.signal);
				if (cents === undefined) throw new ConnectError(`no part ${partNumber}`, Code.NotFound);
				return { cents };
			},
		});
	};
}

/** The client. */
export async function priceOf(transport: Transport, partNumber: string): Promise<number | undefined | "try later"> {
	const client = createClient(PartService, transport);
	try {
		const { cents } = await client.getPrice({ partNumber }, { timeoutMs: DEADLINE_MS });
		return cents;
	} catch (err) {
		if (err instanceof ConnectError) {
			if (err.code === Code.NotFound) return undefined;
			if (err.code === Code.DeadlineExceeded) return "try later";
		}
		throw err;
	}
}
