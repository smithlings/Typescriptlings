// I AM NOT DONE

// Notification preferences are saved as JSON by an older client, so a user
// may have saved some fields, none, or junk. resolvePrefs checks what was
// saved and fills each field the user never set from the defaults.
//
// Users who chose a midnight digest, silence or no signature keep getting
// the defaults instead. An idea from an earlier chapter is wrong in this
// code.
//
// Done when: `resolvePrefs` returns the saved value of every field the user
// set and `DEFAULT_PREFS` for the rest, and only the defaults when the saved
// value has the wrong shape.
export interface Prefs {
	/** Hour of day (0 to 23) to send the daily digest. */
	digestHour: number;
	sound: boolean;
	/** Appended to replies. An empty string appends nothing. */
	signature: string;
}

export const DEFAULT_PREFS = { digestHour: 9, sound: true, signature: "Sent from Acme" } as const satisfies Prefs;

function isSaved(value: unknown): value is { digestHour?: number; sound?: boolean; signature?: string } {
	if (typeof value !== "object" || value === null) return false;
	const v = value as Record<string, unknown>;
	return (
		(v.digestHour === undefined || Number.isInteger(v.digestHour)) &&
		(v.sound === undefined || typeof v.sound === "boolean") &&
		(v.signature === undefined || typeof v.signature === "string")
	);
}

export function resolvePrefs(saved: unknown): Prefs {
	if (!isSaved(saved)) return { ...DEFAULT_PREFS };
	return {
		digestHour: saved.digestHour || DEFAULT_PREFS.digestHour,
		sound: saved.sound || DEFAULT_PREFS.sound,
		signature: saved.signature || DEFAULT_PREFS.signature,
	};
}
