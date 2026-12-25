interface Alarm {
	time: string;
	snooze?: number;
}

function minutesUntilNextRing(alarm: Alarm): number {
	return alarm.snooze || 10;
}

export { minutesUntilNextRing };
