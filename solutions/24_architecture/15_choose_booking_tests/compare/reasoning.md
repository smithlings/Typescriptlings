For the hall as it is today, both are good. {b} is shorter and runs the real SQL. {a} keeps the tests on hall.ts alone. All rules are in hall.ts, and the store only finds what was put
into it. Each question to the fake is one `filter`, so there is little in it that could be wrong. It can also be made to do things that a
real database rarely does, such as failing at the second call. {b} is shorter here only because SQLite can live in
memory. With a database that is a program of its own, every run of the tests would have to start it first.

The change moves two rules. "No two bookings overlap" and "at most two on one day" are now conditions in an `INSERT`, and the fake
needs them as well, because `book` relies on them. So {a} has them twice: in SQL for the website, and in TypeScript for the tests. The
tests of these rules run through the copy.

A mistake in the SQL shows the difference. After the change, the `INSERT` in store.ts looks for bookings with
`from_hour < ?`. Suppose it said `from_hour <= ?`. Then nobody can play from 8 to 9 when somebody else begins at 9. With {b}
the test "the next player begins when the last one ends" is red at once. With {a} all tests stay green, and the members find out. {b} did not change by a single line.

{a} can be saved. Run the tests of `add` twice, once with the fake and once with `SqliteStore`. Such a test, which every
store has to pass, is called a contract test, and big programs with a slow database do it that way. Here it would
be more code for a fake that saves nothing.

Neither {a} nor {b} shows that two servers cannot book the same court, or a third booking for one member. For that you need two connections to one file. What
keeps them apart is that the database runs one statement as a whole.

So ask where a rule lives. If it is in your code, replace the database, and your tests are small and say what you
mean. If it is in the query, the query is what you have to test.
