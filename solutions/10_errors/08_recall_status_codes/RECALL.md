07_maps_sets/02_missing_keys

statusByCode.get(err.code) returns number | undefined, and the shipped
code silenced that with a non-null assertion. Every code in the table
worked, so the gap only showed when someone added a new error code
elsewhere: the response went out with status undefined. Checking for
undefined and falling through to the 500 path is deciding, on purpose,
what a missing key means.
