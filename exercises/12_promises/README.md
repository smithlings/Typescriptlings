# Promises: waiting without standing still

Your code runs on one thread: a line of work that does one thing after another. While a request is
on its way, somebody else does the work, and your thread is free. `await` is the place where your
function steps aside:

```text
your function   start the request, await |                      | go on with the answer
other code                               | a click | a timer    |
the network                              ... on its way ....... |
```

Three things follow from this picture, and the chapter practises them:

- An async function starts at once when you call it, and runs like any other up to its first
  `await`. So the call starts the work, and `await` only waits for it.
- Between two awaits nobody can interrupt you. During an `await`, any other code may run and change
  what you have looked at before. Stop at each `await` and ask who could.
- A promise is only the receipt for work that has started. Dropping it, or no longer waiting for it,
  does not stop the work. If it fails, somebody has to be listening.

## When you want to know more

- After 03_all_settled: which of `all`, `allSettled`, `any` and `race` fits? MDN,
  [Promise concurrency](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise#promise_concurrency).
- After 06_fire_and_forget: what does Node do when a promise rejects and nobody listens? Node,
  [Event: 'unhandledRejection'](https://nodejs.org/api/process.html#event-unhandledrejection).
- After the chapter: MDN,
  [Using promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises), for the
  older style with `then` that you will meet in other people's code.

The guide [How your code runs](../../guides/how-your-code-runs.md) explains the picture itself. Its
first two questions fit here, and the rest belongs to 13_async_control.
