// I AM NOT DONE

// Arrays and objects are passed by reference. Assigning one to a new name, or
// passing it to a function, does not copy it: both names point at the same
// array, and a change through one shows up in the other.
//
//	const settings = defaults;
//	settings.theme = "dark"; // defaults.theme is "dark" too
//
// A function that changes an array it was given surprises its caller, often
// far from the change. A readonly parameter makes the compiler catch it.
//
// TODO:
//  1. Return a new playlist with the track added.
//  2. Leave the caller's array as it was.
//
// Done when: `withTrack` returns the playlist with the track at the end, and
// does not change the array it was given.
export function withTrack(playlist: string[], track: string): string[] {
	playlist.push(track);
	return playlist;
}
