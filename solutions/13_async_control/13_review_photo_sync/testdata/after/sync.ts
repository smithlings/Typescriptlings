// Runs on the laptop of a wedding photographer and brings new photos to the gallery. `run` is
// called every ten minutes, and also when a memory card goes in.

export interface Folder {
	/** The photos that are not in the gallery yet. With a full card this takes a few seconds. */
	newPhotos(): Promise<string[]>;
}

export interface Gallery {
	/** Rejects when the upload fails, or with the signal's reason when the signal aborts. */
	upload(photo: string, signal: AbortSignal): Promise<void>;
}

export interface SyncReport {
	uploaded: number;
	/** In any order. The window shows them in red, with the words "could not be uploaded". */
	failed: string[];
}

/** A photo that takes longer than this counts as failed. */
const LIMIT_MS = 60_000;
const AT_ONCE = 4;

export class PhotoSync {
	readonly #folder: Folder;
	readonly #gallery: Gallery;
	#busy = false;

	constructor(folder: Folder, gallery: Gallery) {
		this.#folder = folder;
		this.#gallery = gallery;
	}

	/** The window shows a turning wheel while this is true. */
	get busy(): boolean {
		return this.#busy;
	}

	/**
	 * Uploads what is new. While one sync runs, a second call does nothing and gives undefined.
	 * The Cancel button aborts the signal, and then this rejects with the signal's reason.
	 */
	async run(signal: AbortSignal): Promise<SyncReport | undefined> {
		if (this.#busy) return undefined;
		const photos = await this.#folder.newPhotos();
		if (photos.length === 0) return { uploaded: 0, failed: [] };
		this.#busy = true;
		try {
			const report: SyncReport = { uploaded: 0, failed: [] };
			const stop = AbortSignal.any([signal, AbortSignal.timeout(LIMIT_MS)]);
			const queue = photos.values();
			const work = async (): Promise<void> => {
				for (const photo of queue) {
					try {
						await this.#gallery.upload(photo, stop);
						report.uploaded++;
					} catch {
						report.failed.push(photo);
					}
				}
			};
			await Promise.all(Array.from({ length: AT_ONCE }, work));
			return report;
		} finally {
			this.#busy = false;
		}
	}
}
