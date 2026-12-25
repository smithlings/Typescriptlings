Hints for this exercise, from far to near. Take one at a time.

## Who knows the ids?

The caller writes them down, and the type `string` forgets them. In 01_generic_functions
a type parameter keeps what the caller passed in. Here it has to keep the ids, and `Tab`
and `Page` already have a place for them.

## A wrong start still compiles

Hover over the call in your editor. The compiler works out a type parameter from every
argument in which it stands. If it stands in the start too, a wrong start is one
more id. Only the list should count.

## Leave one argument out

`NoInfer<T>` is the same type as T, but the compiler does not use that place to
work out T. It only checks it. For example, in

    function pick<T extends string>(all: T[], first: NoInfer<T>): T

only `all` decides what T is.

## The list from a file

There the id is any text, and no type can help. Look for the id in the list before you
open the tab.
