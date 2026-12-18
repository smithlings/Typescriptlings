// Billing sends the same notice ("Invoice in_42 is paid") over email, SMS
// and Slack, and each channel has its own shape and its own length limit.
// SMS is the strict one: a carrier splits anything past 160 characters
// into several billed messages, and some phones show them out of order.
// Once your tests pass, the runner shows two ways to write this module,
// and asks which one you would rather change next.
//
//	render("slack", { title: "Paid", text: "in_42" }); // "*Paid*\nin_42"
//
// Done when: `render` gives the right text for every `Channel`, and no SMS
// is longer than 160 characters: a longer one is cut and ends in "...".
// `Notice` keeps its fields.
export type Channel = "email" | "sms" | "slack" | "push";

export interface Notice {
	title: string;
	text: string;
}

function cut(text: string, limit: number): string {
	return text.length <= limit ? text : `${text.slice(0, limit - 3)}...`;
}

function format(channel: Channel, notice: Notice): string {
	switch (channel) {
		case "email":
			return `Subject: ${notice.title}\n\n${notice.text}`;
		case "sms":
			return `${notice.title}: ${notice.text}`;
		case "slack":
			return `*${notice.title}*\n${notice.text}`;
		case "push":
			return `${notice.title}\n${notice.text}`;
	}
}

function limit(channel: Channel): number {
	switch (channel) {
		case "email":
			return Number.POSITIVE_INFINITY;
		case "sms":
			return 160;
		case "slack":
			return 4000;
		case "push":
			return 100;
	}
}

/** Channels that may only carry plain ASCII. */
function asciiOnly(channel: Channel): boolean {
	switch (channel) {
		case "sms":
		case "push":
			return true;
		default:
			return false;
	}
}

export function render(channel: Channel, notice: Notice): string {
	const text = cut(format(channel, notice), limit(channel));
	return asciiOnly(channel) ? text.normalize("NFKD").replace(/[^\x20-\x7e\n]/g, "") : text;
}
