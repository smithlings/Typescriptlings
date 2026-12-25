interface Settings {
	language: string;
	reminders: string[];
}

function reminderCount(column: string): number {
	const settings = JSON.parse(column) as Settings;
	return settings.reminders.length;
}

export { reminderCount };
