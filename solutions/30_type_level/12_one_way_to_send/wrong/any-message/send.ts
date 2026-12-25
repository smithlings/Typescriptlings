// Wrong: lists the channels and the messages, and does not say which belong together
// Caught by: the calls that must not compile do not
type Message = { phone: string; text: string } | { address: string; subject: string; text: string } | { text: string };

export function send(channel: "sms" | "mail" | "door", message: Message): string {
	const { phone, address, subject, text }: { phone?: string; address?: string; subject?: string; text: string } = message;
	if (channel === "sms") return `sms to ${phone}: ${text}`;
	if (channel === "mail") return `mail to ${address}, ${subject}: ${text}`;
	return `card: ${text}`;
}
