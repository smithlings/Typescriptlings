Hints for this exercise, from far to near. Take one at a time.

## The class is already written

NotFoundError exists, with an id field, but nothing throws it. Look at
what findTheme throws for a missing theme instead.

## How themeFor decides to fall back

themeFor recognises a missing theme by the start of the message text.
That breaks the day someone rewords the message, and it is the reason
the class exists.

## Throw the class, check the class

Have findTheme throw the class with the id, and have themeFor check the
error's class rather than its text. Every other error still goes back up.
