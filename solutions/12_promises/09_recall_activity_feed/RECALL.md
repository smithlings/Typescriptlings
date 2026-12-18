05_arrays/03_to_sorted

latest() called reverse() on the events the feed had cached, and reverse
turns the array around in place. The cached promise handed that same
array to every later view, so the sidebar flipped on each refresh and the
timeline came out upside down after it. toReversed() returns a copy and
leaves the shared array as the API sent it.
