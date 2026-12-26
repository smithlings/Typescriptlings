interface Session {
	token: string | null;
}

function keepAlive(session: Session, ping: (token: string) => void): void {
	if (session.token === null) return;
	setTimeout(() => {
		ping(session.token!);
		keepAlive(session, ping);
	}, 30_000);
}

export { keepAlive };
