// Sound: waits in pieces that are as long as a timer allows. It wakes up twice in six weeks, but if the clock of the machine is put forward in between, the reminder is late by as much
// A dentist's program reminds people of their appointments. When the desk makes an
// appointment, the program calls `remindAt` with the time for the SMS. It has worked like
// this since spring, and most people come back within two or three weeks.
//
// Today Mr Okafor makes an appointment for his yearly check. It is in six weeks, and the
// SMS is to go out the day before.
//
// Done when: `remindAt` sends each reminder once, for any date.
// - It never sends before the time has come, and at most an hour after it.
// - A time that is over already is sent at once.
// - A reminder that was taken off the list is not sent, however long it has waited.
//
// The tests move `setTimeout`, `setInterval` and `Date` by hand, months in a moment.
const DAY = 24 * 60 * 60 * 1000;

/**
 * Calls `send` once, when the time `at` has come. Gives back a function that takes the
 * reminder off the list. `at` is always a valid date.
 */
export function remindAt(at: Date, send: () => void): () => void {
	let timer: ReturnType<typeof setTimeout> | undefined;
	const look = (): void => {
		const left = at.getTime() - Date.now();
		if (left <= 0) send();
		else timer = setTimeout(look, Math.min(left, DAY * 24));
	};
	look();
	return () => clearTimeout(timer);
}
