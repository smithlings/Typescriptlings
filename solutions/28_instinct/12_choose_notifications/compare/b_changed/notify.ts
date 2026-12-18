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

interface ChannelFormat {
	limit: number;
	/** Strip anything but plain ASCII after cutting. */
	asciiOnly: boolean;
	format(notice: Notice): string;
}

const CHANNELS: Record<Channel, ChannelFormat> = {
	email: { limit: Number.POSITIVE_INFINITY, asciiOnly: false, format: (n) => `Subject: ${n.title}\n\n${n.text}` },
	sms: { limit: 160, asciiOnly: true, format: (n) => `${n.title}: ${n.text}` },
	slack: { limit: 4000, asciiOnly: false, format: (n) => `*${n.title}*\n${n.text}` },
	push: { limit: 100, asciiOnly: true, format: (n) => `${n.title}\n${n.text}` },
};

export function render(channel: Channel, notice: Notice): string {
	const { limit, asciiOnly, format } = CHANNELS[channel];
	const text = cut(format(notice), limit);
	return asciiOnly ? text.normalize("NFKD").replace(/[^\x20-\x7e\n]/g, "") : text;
}
