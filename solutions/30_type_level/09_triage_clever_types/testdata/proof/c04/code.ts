interface Events {
	enter: { ticket: string };
	leave: { ticket: string };
	stuck: { since: string };
}

type Handlers = { [Name in keyof Events as `on${Capitalize<Name>}`]: (event: Events[Name]) => string };

const screen: Handlers = {
	onEnter: ({ ticket }) => `welcome, ${ticket}`,
	onLeave: ({ ticket }) => `goodbye, ${ticket}`,
	onStuck: ({ since }) => `stuck since ${since}`,
};

export { type Handlers, screen };
