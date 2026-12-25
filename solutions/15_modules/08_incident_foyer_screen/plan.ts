export interface Showing {
	id: number;
	day: string;
	time: string;
	film: string;
	seats: number;
}

/** The films of these weeks. A new plan comes with a new version of the program. */
export const plan: readonly Showing[] = [
	{ id: 1, day: "2026-03-06", time: "17:00", film: "The Lighthouse", seats: 80 },
	{ id: 2, day: "2026-03-06", time: "20:15", film: "Night Train", seats: 120 },
	{ id: 3, day: "2026-03-07", time: "14:30", film: "Snow Fox", seats: 120 },
	{ id: 4, day: "2026-03-07", time: "20:15", film: "Night Train", seats: 120 },
	{ id: 5, day: "2026-03-08", time: "11:00", film: "Snow Fox", seats: 80 },
	{ id: 6, day: "2026-03-09", time: "20:15", film: "Harbour", seats: 80 },
	{ id: 7, day: "2026-03-10", time: "20:15", film: "Two Sisters", seats: 80 },
];
