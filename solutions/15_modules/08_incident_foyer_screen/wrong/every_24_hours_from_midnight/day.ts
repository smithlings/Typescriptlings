// Wrong: not every day has 24 hours, and after the change to summer time the timer comes an hour late
// Caught by: three weeks later there is summer time, and midnight in Berlin is an hour earlier
const berlin = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" });
let day = berlin.format(new Date());
const HOUR = 3_600_000;
const sinceMidnight = (Date.now() + HOUR) % (24 * HOUR);
const next = (): void => {
	day = berlin.format(new Date());
};
setTimeout(() => {
	next();
	setInterval(next, 24 * HOUR).unref();
}, 24 * HOUR - sinceMidnight).unref();
export const today = (): string => day;
