Hints for this exercise, from far to near. Take one at a time.

## What gets lost between the two parameters?

`keyof Events` is any name, and `Events[keyof Events]` is any payload. Each of them
is right alone. Nothing says that the two have to come from the same event.

## The listener first

In 03_keyof a type parameter stands for the one key of this call, and the second
type is looked up with it. That is all that on() needs.

## The same idea in emit() leaves a hole

Pass a variable that can hold any name. The type parameter then stands for all of
them at once, so the payload may belong to any of them. For a listener this does no
harm, because it has to cope with every payload. For emit() it does.

What you want is one list of allowed pairs. For the events of a lift you could write it
by hand:

    lift(...pair: ["stopped", number] | ["alarm", string])

## From the lift to any events

Such a union can be made from `Events`, in two small steps. First go through the keys as in
the header, with a pair instead of `boolean`. For the lift that gives

    { stopped: ["stopped", number]; alarm: ["alarm", string] }

Then `[keyof Events]` behind the closing brace takes all the values out, as a union. Try each
step alone and hover over the result.
