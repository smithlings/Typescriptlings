// I AM NOT DONE

// An upload service lets at most a few uploads talk to storage at once. A
// Slots object hands out that many slots: take() waits until one is free,
// give() hands it back, or straight to the next upload in line.
// withSlot() runs one upload inside a slot, and an upload's error still
// reaches its caller, who reports it to the user.
//
// Something learned in an earlier chapter is wrong in this code, and after a
// few failed uploads the service stops uploading at all.
//
// Done when: `withSlot` runs the work inside one of the `Slots` and returns
// its result or rejects with its error, never more uploads run at once than
// there are slots, and every slot is free again once the uploads are over,
// failed ones included.
export class Slots {
	#free: number;
	readonly #waiting: (() => void)[] = [];

	constructor(count: number) {
		this.#free = count;
	}

	get free(): number {
		return this.#free;
	}

	async take(): Promise<void> {
		if (this.#free > 0) {
			this.#free--;
			return;
		}
		const { promise, resolve } = Promise.withResolvers<void>();
		this.#waiting.push(resolve);
		await promise;
	}

	give(): void {
		const next = this.#waiting.shift();
		if (next) next();
		else this.#free++;
	}
}

export async function withSlot<T>(slots: Slots, work: () => Promise<T>): Promise<T> {
	await slots.take();
	const result = await work();
	slots.give();
	return result;
}
