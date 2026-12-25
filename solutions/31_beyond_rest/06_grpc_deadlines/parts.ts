// A gRPC call has no HTTP status to look at. It ends with a code, and a client in
// TypeScript gets a `ConnectError` with it:
//
//	throw new ConnectError("no room 7", Code.NotFound);            on the server
//	if (err instanceof ConnectError && err.code === Code.NotFound)  on the client
//
// Other errors arrive as `Code.Internal`, without their message. `Code.Unavailable`
// means that there was no connection.
//
// Each call should have a deadline. After it, the client gets `Code.DeadlineExceeded`.
// The server knows it too: its `ctx.signal` aborts at that time, or if the client leaves.
//
//	await client.getRoom({ number: 7 }, { timeoutMs: 500 });
//	getRoom: async ({ number }, ctx) => ({ beds: await count(number, ctx.signal) })
//
// Done when: `partRoutes` serves the `PartService`, and `priceOf` asks it:
//  - `priceOf` gives the cents, and undefined if there is no such part.
//  - It gives "try later" if the server cannot be reached or has not answered after
//    `DEADLINE_MS`. The `Warehouse` then gets the abort, and stops its search.
//  - Every other failure rejects.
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
			if (err.code === Code.DeadlineExceeded || err.code === Code.Unavailable) return "try later";
		}
		throw err;
	}
}
