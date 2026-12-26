// Wrong: the address has to be there, but it may be undefined, and that is the mail to undefined
// Caught by: the calls that must not compile do not
type Call =
	| [channel: "sms", message: { phone: string; text: string }]
	| [channel: "mail", message: { address: string | undefined; subject: string; text: string }]
	| [channel: "door", message: { text: string }];

export function send(...[channel, message]: Call): string {
	switch (channel) {
		case "sms":
			return `sms to ${message.phone}: ${message.text}`;
		case "mail":
			return `mail to ${message.address}, ${message.subject}: ${message.text}`;
		case "door":
			return `card: ${message.text}`;
	}
}
