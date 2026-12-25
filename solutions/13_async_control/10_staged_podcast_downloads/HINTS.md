Hints for this exercise, from far to near. Take one at a time.

## Stage 1: three places

Exercise 03 has a pool that never does more than a number of things at once and
keeps the results in order. What is different here is what happens when one of them
fails. Which part of the code should notice that, the pool or the single download?

Give the single download a method of its own that never rejects. It has the `try`
and the `catch`, and returns a `Result` whatever happens to the episode. The pool
then knows nothing about failures, and each later stage has a place to go to.

## Stage 2: what does a tap reach?

`Result` gets a third form, with the state "cancelled". If two episodes share a
signal, they stop together, so each needs an `AbortController` of its own. The name
of an episode is not enough to find it: it can be started a second time while the
first start is still winding up. So make one object for each episode of each list,
with its name and its controller.

## Stage 2: from the tap to the result

Keep the objects that are not finished in a `Set` on the class. `start` puts all of
its own in at the beginning, and the pool takes each one out when its result is there.
`cancel` aborts every object in the set that has this name, so a late tap finds
nothing. The single download gets the signal and hands it on to `load`. It looks at
`signal.aborted` twice: before it loads, for an episode that was still waiting, and
in the `catch`, to tell "cancelled" from "failed".

## Stage 3: two reasons to stop

An episode now stops for its own reason or because the window closes. Exercise 02
joins two such signals into one, and the single download need not know which of the
two it was. Without a signal from the window, its own is enough. The joined signal
leaves no listener on the window's. If you listen to that one yourself,
09_listener_leak shows what has to happen when the list is finished.
