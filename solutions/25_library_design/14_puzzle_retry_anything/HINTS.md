Hints for this exercise, from far to near. Take one at a time.

## Take it apart, or leave it whole

`(...args: A) => Promise<R>` takes the type of a function apart and builds a new one. Whatever has
no place in `A` and `R` is lost. Is there a type that already has all of it?

## Which functions may come in?

The type parameter can stand for the whole function, `F`, and `F` comes back out. `extends` says
which functions may come in: any arguments, and a promise as the answer. The header has the first half.

## What goes out

Inside, write an ordinary new function that hands on `this` and its arguments. It has no fields yet:
`Object.assign(again, fn)` copies them. The compiler cannot know that this is as good as `F`, and
that is the place for the one cast. (`new Proxy(fn, { apply })` does the same without a copy and
without a cast. It puts an object in front of `fn` and changes only what a call does.)
