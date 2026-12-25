Hints for this exercise, from far to near. Take one at a time.

## Read the test's calls

describeFetch("42") and describeFetch("42", { includeOrders: true }). The
second argument is one optional object.

## Destructure the object

Take a FetchUserOptions as the second parameter, destructure its two
fields with defaults of false, and give the whole parameter a default of {}
so it can be left out. For the connect of the header that would be
`{ port = 5432 }: ConnectOptions = {}`.
