Hints for this exercise, from far to near. Take one at a time.

## this depends on the call

dispatch calls handler() on its own, with nothing before the dot. A method
called that way has no object to be this.

## Bind this when the object is made

An arrow function takes this from where it is defined. Defined as a class
field, that is the instance being constructed.

## Turn the method into a field

`name = () => { ... };` in a class is a field that holds an arrow function.
Make increment one. Callers do not change.
