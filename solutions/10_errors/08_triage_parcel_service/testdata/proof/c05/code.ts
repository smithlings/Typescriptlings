interface Van {
	onFailure(listener: (err: Error) => void): void;
}

class Desk {
	readonly messages: string[] = [];

	readonly note = (err: Error): void => {
		this.messages.push(err.message);
	};
}

function connect(van: Van, desk: Desk): void {
	van.onFailure(desk.note);
}

export { connect, Desk };
