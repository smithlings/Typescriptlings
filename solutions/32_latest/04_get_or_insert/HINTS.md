Hints for this exercise, from far to near. Take one at a time.

## Where the list goes

Follow the array made by `?? []` for a tag the map has not seen. Who keeps
a reference to it after the push?

## Store, then push

A new tag needs its empty list stored in the map before an id goes in, and
an existing tag needs its stored list back.

## Close to the fix

Map now has a method that returns the stored value or stores and returns a
new one. Its "Computed" form builds the default only when needed.
