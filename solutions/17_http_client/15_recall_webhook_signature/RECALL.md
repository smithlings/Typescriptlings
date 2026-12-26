12_promises/01_forgotten_await

An async function always returns a promise, also when its result is a short
string. Often the compiler notices, because a promise does not fit where a
string is wanted. A template literal takes any value, so here it said
nothing.
