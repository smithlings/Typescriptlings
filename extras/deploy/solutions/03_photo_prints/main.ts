// This file is finished. The task is in worker.ts. The lab is another service, at the address LAB_URL.
import { type Job, type Lab, work } from "./worker.ts";

const { LAB_URL, GRACE_MS } = process.env;

const post = async (path: string, signal?: AbortSignal): Promise<Response> => {
	const res = await fetch(`${LAB_URL}${path}`, { method: "POST", ...(signal && { signal }) });
	if (!res.ok) throw new Error(`${path}: the lab answered ${res.status}`);
	return res;
};

const lab: Lab = {
	async take(signal) {
		const res = await post("/take", signal);
		return res.status === 204 ? undefined : ((await res.json()) as Job);
	},
	async print(job, signal) {
		await (await post(`/print/${job.id}`, signal)).text();
	},
	async done(job) {
		await (await post(`/done/${job.id}`)).text();
	},
	async giveBack(job) {
		await (await post(`/back/${job.id}`)).text();
	},
};

const stopping = new AbortController();
process.on("SIGTERM", () => stopping.abort());
await work(lab, stopping.signal, Number(GRACE_MS));
console.log("the worker has ended");
