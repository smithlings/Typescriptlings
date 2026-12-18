Hints for this exercise, from far to near. Take one at a time.

## Look at what each function returns

layout, homePage and aboutPage return `Html`. One function returns a plain
`string`. The tag treats those two very differently.

## What the tag does with a value

html`...` escapes every value it does not recognise as HTML. A plain string
is text to it, even if it is full of tags. A value built by the tag itself
is marked as HTML and goes in unchanged.

## Keep the escaping, fix the type

Do not unmark the nav in layout. Build the nav, including the account part,
with the same tag the other functions use, so the user name inside it is
escaped and the nav itself is not.
