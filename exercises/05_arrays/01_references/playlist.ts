// I AM NOT DONE

// Arrays and objects are passed by reference. Assigning one to a new name, or
// passing it to a function, does not copy it: both names point at the same
// array, and a push through one shows up in the other.
//
//	const copy = [...original]; // a new array with the same elements
//
// A function that changes an array it was given surprises its caller. Copy,
// or mark the parameter readonly so the compiler stops you.
//
// TODO:
//  1. Return a new playlist with the track added, and leave the input alone.
export function withTrack(playlist: string[], track: string): string[] {
	playlist.push(track);
	return playlist;
}
