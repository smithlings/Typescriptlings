import assert from "node:assert/strict";
import { test } from "node:test";
import { type ConnectRouter, createClient } from "@connectrpc/connect";
import { type RunningServer, serve } from "../_kit/grpc.ts";
import { describeTide, type Reading, tideRoutes } from "./tides.ts";
import { TideService, Trend } from "./tides_pb.ts";

const HUSUM: Reading = { centimetres: 142, nextHigh: 180, trend: "rising", at: new Date("2027-01-08T06:30:00Z") };

/** Starts a server, and gives what `use` makes of the way to it. */
async function withServer<T>(routes: (router: ConnectRouter) => void, use: (transport: RunningServer["transport"]) => Promise<T>) {
	const server = await serve(routes);
	try {
		return await use(server.transport);
	} finally {
		await server.stop();
	}
}

const tideOf = (reading: Reading) =>
	withServer(
		tideRoutes(async () => reading),
		(transport) => createClient(TideService, transport).getTide({ harbour: "Husum" }),
	);

const textFor = (reading: Reading) =>
	withServer(
		tideRoutes(async () => reading),
		(transport) => describeTide(transport, "Husum"),
	);

test("the server answers with all that the instrument says", async () => {
	const tide = await tideOf(HUSUM);
	assert.equal(tide.centimetres, 142);
	assert.equal(tide.nextHighCentimetres, 180, "the reading has a forecast of 180 cm");
	assert.equal(tide.trend, Trend.RISING, "the reading says rising");
	assert.equal(tide.measuredAt, 1799389800000n, "measured_at is the time of the reading in milliseconds");
	assert.equal((await tideOf({ ...HUSUM, trend: "falling" })).trend, Trend.FALLING, "the reading says falling");
});

test("no forecast is not a forecast of 0", async () => {
	assert.equal((await tideOf({ ...HUSUM, nextHigh: null })).nextHighCentimetres, undefined, "nobody has made a forecast");
	assert.equal((await tideOf({ ...HUSUM, nextHigh: 0 })).nextHighCentimetres, 0, "the forecast is 0 cm, and it has to arrive");
});

test("the server asks for the harbour in the request", async () => {
	const asked: string[] = [];
	const read = async (harbour: string) => {
		asked.push(harbour);
		return HUSUM;
	};
	await withServer(tideRoutes(read), (transport) => describeTide(transport, "Emden"));
	assert.deepEqual(asked, ["Emden"]);
});

test("the client makes a text of it", async () => {
	assert.equal(await textFor(HUSUM), "Husum: 142 cm, rising, next high tide 180 cm");
	assert.equal(await textFor({ ...HUSUM, trend: "falling", nextHigh: null }), "Husum: 142 cm, falling");
	assert.equal(await textFor({ ...HUSUM, centimetres: 0, nextHigh: -5 }), "Husum: 0 cm, rising, next high tide -5 cm");
	assert.equal(await textFor({ ...HUSUM, nextHigh: 0 }), "Husum: 142 cm, rising, next high tide 0 cm");
});

test("a server that is newer or older than the client", async () => {
	const answers = [
		{ tide: { centimetres: 12 }, why: "the server did not set the trend" },
		{ tide: { centimetres: 12, trend: 7 as Trend }, why: "the server sent a trend with the number 7" },
	];
	for (const { tide, why } of answers) {
		const routes = (router: ConnectRouter) => router.service(TideService, { getTide: () => tide });
		const text = await withServer(routes, (transport) => describeTide(transport, "Husum"));
		assert.equal(text, "Husum: 12 cm, trend unknown", why);
	}
});
