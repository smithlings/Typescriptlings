Hints for this exercise, from far to near. Take one at a time.

## Only one kind of order fails

The normal export and the wrong-shape exports pass. Look at the export the
failing test sends, and at what is different about it.

## The shape checks are not the problem

An empty array passes `every`, so that order gets through validation. Follow
its lines past the checks and find the call that cannot cope with nothing.

## Where does the sum start?

The array method that adds the cents is called with only a callback. Ask
what it uses as the starting total, and what it does when there is no first
element to use.
