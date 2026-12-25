// Runs in a process of its own, because the process is what ends.
import { Board, createApp } from "../after/board.ts";

const app = createApp({
	board: new Board(),
	nameOf: () => "Ada",
	mailAll: async () => {
		throw new Error("the mail server is down");
	},
});
const headers = { origin: "https://choir.example" };
const response = await app.request("https://choir.example/board", { method: "POST", headers, body: new URLSearchParams({ text: "hello" }) });
console.log(`answered ${response.status}`);
setImmediate(() => console.log("still running"));
