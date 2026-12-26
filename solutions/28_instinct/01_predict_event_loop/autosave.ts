// JavaScript runs one piece of code at a time. When the current code ends,
// the engine first drains the microtask queue (promise callbacks, the rest
// of an async function after an await), and only then picks the next task,
// such as a timer. This round is the event loop, and one task with all its
// microtasks is one turn of it. Code that guesses the order wrong reads state
// before the work that sets it has run, often only when the server is busy.
//
//	setTimeout(() => log.push("task"), 0);
//	Promise.resolve().then(() => log.push("microtask"));
//
// Done when: after `await submitDraft(log)` resolves, the draft has been
// saved and the log says so, in the order the save happened.
export async function submitDraft(log: string[]): Promise<void> {
	let saved = false;
	const save = new Promise<void>((resolve) => {
		setTimeout(() => {
			saved = true;
			log.push("saved");
			resolve();
		}, 0);
	});
	log.push("queued");
	await save;
	log.push(saved ? "confirmed" : "pending");
}
