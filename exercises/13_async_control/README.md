# Async control: stop, limit, take turns

In 12_promises you started work and waited for it. This chapter is about the rest: who can stop it,
how much of it runs at once, and what else has to wait meanwhile.

Everything on your thread takes turns. An `await` pauses only its own function, and whoever called
that function goes on. When there is no code left to go on with, Node looks for the next piece,
always in this order:

```text
1. microtasks: functions that go on after an await, callbacks of promises.
               Node takes them until none is left, new ones included.
2. then one of the others: a timer, a request, an answer from the network or the disk.
               After it, back to 1.
```

So an `await` on something that is finished already lets no request in, and a long calculation lets
nothing in at all. The signals that this chapter begins with do not interrupt anything either.
`abort()` sets a mark and calls the listeners, and code that does not look goes on.

There are two ways out for a long calculation. Cut it into pieces that let the others have a turn,
or give it to a worker, a second thread with variables of its own. The exercises
08_starved_event_loop and 14_staged_flood_map do one each.

## When you want to know more

- After 02_signal_any: what else can a signal do? MDN,
  [AbortSignal](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal).
- After 08_starved_event_loop: what blocks a server, besides a loop? Node,
  [Don't block the event loop](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop).
- With 14_staged_flood_map: what can I send to a worker, and what becomes of it? Node,
  [Worker threads](https://nodejs.org/api/worker_threads.html), the parts "new Worker" and
  "port.postMessage".

After the chapter, read the guide [How your code runs](../../guides/how-your-code-runs.md). It has
small programs to predict, on gaps, blocking, workers and memory, and says what differs in a browser
and in Bun.
