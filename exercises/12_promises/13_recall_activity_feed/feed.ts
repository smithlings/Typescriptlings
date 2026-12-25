// I AM NOT DONE

// The activity feed of a team dashboard. The events come from a slow API,
// so the feed loads them once and keeps the promise: every view after the
// first reuses it, and two views opened at once share one request. The API
// returns events oldest first. The timeline shows them in that order and
// the sidebar shows the newest first.
//
// Users report that the feed flips order every time they open it again,
// and that after the sidebar has loaded the timeline is upside down.
//
// Done when: `ActivityFeed` asks its `LoadEvents` function once, `timeline`
// always lists events oldest first, and `latest` always lists the newest
// `limit` events newest first, in any order of calls.
export interface ActivityEvent {
	at: number;
	text: string;
}

export type LoadEvents = () => Promise<ActivityEvent[]>;

export class ActivityFeed {
	readonly #load: LoadEvents;
	#events: Promise<ActivityEvent[]> | undefined;

	constructor(load: LoadEvents) {
		this.#load = load;
	}

	#all(): Promise<ActivityEvent[]> {
		this.#events ??= this.#load();
		return this.#events;
	}

	async timeline(): Promise<string[]> {
		return (await this.#all()).map((e) => e.text);
	}

	async latest(limit: number): Promise<string[]> {
		const events = await this.#all();
		return events
			.reverse()
			.slice(0, limit)
			.map((e) => e.text);
	}
}
