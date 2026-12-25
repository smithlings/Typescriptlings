// Wrong: looks the message up by its channel, so a channel that is "sms or mail" takes the message of either
// Caught by: the calls that must not compile do not
interface Messages {
	sms: { phone: string; text: string };
	mail: { address: string; subject: string; text: string };
	door: { text: string };
}

export function send<Channel extends keyof Messages>(channel: Channel, message: Messages[Channel]): string {
	const { phone, address, subject, text }: { phone?: string; address?: string; subject?: string; text: string } = message;
	switch (channel) {
		case "sms":
			return `sms to ${phone}: ${text}`;
		case "mail":
			return `mail to ${address}, ${subject}: ${text}`;
		default:
			return `card: ${text}`;
	}
}
