/** How many maps were computed on this thread. Each worker loads this file anew and has a number of its own. */
export const counted = { maps: 0 };

/**
 * The model of the institute, which stays as it is: how many fields of a map are under water after so
 * many hours of rain. A map has the height of each field, and the water rises by one every hour.
 *
 * It goes through all fields for each hour, in one go. Throws a RangeError for a field without a height (255).
 */
export function floodedAfter(heights: Uint8Array, hours: number): number {
	counted.maps++;
	let flooded = 0;
	for (let level = 1; level <= hours; level++) {
		flooded = 0;
		for (const [field, height] of heights.entries()) {
			if (height === 255) throw new RangeError(`field ${field} has not been measured`);
			if (height < level) flooded++;
		}
	}
	return flooded;
}
