// Wrong: the phone number has to be there, but it may be undefined
// Caught by: the calls that must not compile do not
type Call =
	| [channel: "sms", message: { phone: string | undefined; text: string }]
	| [channel: "mail", message: { address: string; subject: string; text: string }]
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
