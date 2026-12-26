# typescriptlings

Small broken TypeScript programs that you fix one at a time, for people who build for the
web. Each one is about one idea and is checked by the type checker and `node --test`.

You need git and Node 26 or later. You should have written small programs in some language,
but you do not need to know any TypeScript. [Getting started](guides/getting-started.md) has
every step for a new computer.

```
git clone https://github.com/smithlings/typescriptlings && cd typescriptlings
npm install
npm run watch
```

`watch` opens the first unfinished exercise and re-checks it every time you save. When it
passes, delete the `// I AM NOT DONE` line to move on. If you are stuck, try `npm run hint`.
The answers are in `solutions/`.

## Limitations

- Only run on Linux so far. macOS and Windows are untested.
- There is no DOM and no front-end framework. Everything runs in Node.
- Your editor reports errors under `exercises/`. Those are the exercises.
- Nothing in `exercises/` or `solutions/` is meant for production.

## Guides

- [Getting started](guides/getting-started.md)
- [Chapters](guides/chapters.md), with a shorter route
- [Using typescriptlings](guides/usage.md): the commands and the kinds of exercise
- [About typescriptlings](guides/about.md): what it can't teach you, and what to do after it
- [Troubleshooting](guides/troubleshooting.md)
- [Extra packs](guides/extras.md): Postgres, tracing and deployment
- [How your code runs](guides/how-your-code-runs.md), for after chapter 13
- [Instincts](guides/instincts.md). It has spoilers, so do a few triage exercises first.
- [Writing an exercise](guides/writing-exercises.md), [recall exercises](guides/recall.md)
  and [the latest chapter](guides/latest.md), for contributors
- [Credits and further reading](CREDITS.md)

## Licence

MIT. See [LICENSE](LICENSE).

## Lore

The name and the format come from [rustlings](https://github.com/rust-lang/rustlings), by way
of its sibling [golings](https://github.com/smithlings/golings), whose chapter list this one
started from.

Have fun learning!
