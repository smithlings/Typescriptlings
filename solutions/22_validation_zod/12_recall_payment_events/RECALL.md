02_narrowing/05_exhaustive_never

When the schema got a third kind of event, z.infer gave the type a third
member. The compiler could have named describe as a place to change, but a
default that returns a text is a valid answer to everything. A default that
assigns the event to `never` makes the next new event a compile error.
