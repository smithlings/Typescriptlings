The change builds a second app from some of the same handlers, with fewer
dependencies than the first.

{b} already has a handler per job, each taking exactly what it uses. The
list handler takes a store, and a store is all the staff app has, so the
staff app is three lines that reuse it, plus a small count handler. Nobody
has to invent a clock the staff app never reads.

{a} wrote every handler inline in createApp, closing over the whole
`deps` object. To show the same list it has to pull that handler out
into a function of the store first, which is the step {b} had already
taken, or copy the markup and hope the two copies stay in step. Passing a
fake clock to createApp to get at the list would also bring the POST
route along, which the staff app must not have.

{a} is the better design when every handler needs the same things and
there is only one app. Say every handler must now log through an
operator's logger: {a} adds one field to `Deps`, while {b} adds an
argument to every factory and every line that calls one.

Ask whether the handlers will be put together in more than one way.
