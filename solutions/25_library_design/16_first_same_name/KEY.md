# Key

## a

cost: 10 minutes
The same error, at the same 31 places. The lock file is unchanged, so the same packages were
installed.

## b

cost: 15 minutes
Version 2.0.0 of the first week of December refuses fractions of a cent: `new Money(0.5)`
throws. In 1.4.0 it was rounded. Fields, methods and their types are the same, letter by letter.

## c

cost: 45 minutes
It compiles. The first real invoice stops the program:

    TypeError: Cannot read private member #cents from an object whose class did not declare it
        at Money.plus (.../node_modules/@till/invoice/node_modules/@till/money/money.js:9:40)
        at Invoice.add (.../node_modules/@till/invoice/invoice.js:5:29)

## d

cost: 1 minute
`npm ls` prints what is installed as a tree. A package stands under the one that asked for it:

    her-program@3.1.0 /home/noor/her-program
    ├─┬ @till/invoice@5.2.0
    │ └── @till/money@2.0.0
    └── @till/money@1.4.0

`@till/invoice` 5.1.0, which she had until yesterday, asked for `^1.0.0` of `@till/money`. 5.2.0
asks for `^2.0.0`.

## e

cost: 2 minutes
The same error, at the same 31 places, with TypeScript 7.1 from her own `node_modules`. So the
editor shows exactly what the compiler says.

## cause 1

verdict: wrong
Editors do fall behind, and restarting one is a cheap habit. If that were it, what would the
command line say?

## cause 2

verdict: wrong
A damaged package gives missing files or missing types. This message knows both classes and
their private fields very well. Which two does it know?

## cause 3

verdict: wrong
You are close, since a new version is part of the story. But a missing method would be named in
the message, and this one names `#cents`, which both have. Would it compile if the two texts
were the same, letter by letter?

## cause 4

verdict: right
Her program has 1.4.0 and `@till/invoice` brought its own 2.0.0. `^1.0.0` and `^2.0.0` have no
version in common, so npm installs both, one inside of the other. Each file has its own class
`Money`. A field with `#` belongs to the class that declares it, and no other class can read it,
even one with the same text. The compiler says exactly that, and at run time it is true as well.

Today she goes back to `@till/invoice` 5.1.0, or takes `@till/money` 2.0.0 herself, if she never
makes half cents. Either way `npm ls` shows one copy, and all 31 places compile without a cast.

The lasting repair is yours. `@till/invoice` takes a `Money` from its callers, so it has to use
the callers' copy. It says that with `peerDependencies` in its package.json: "whoever uses me
brings `@till/money` 2". Then npm complains at the install. And a package that now needs another
major version of a type in its own functions has made a breaking change. 5.2.0 should have been
6.0.0.

## cause 5

verdict: wrong
It is the other way round. TypeScript compares most types by what they contain, and the name
does not count. Only for private fields it asks where they were declared. That is why the names
in the message look the same.

## order

moves: d
cue: breaking-change
"X is not assignable to X" reads like a joke of the compiler. Take it at its word: there are two
things with this name. Where can a second one come from, if nobody has written one? From a
second copy of the file. The check for that takes a minute, and she had changed one thing
yesterday, the list of packages.

e before d is no mistake. It takes two minutes and rules out the editor. It cannot tell the
other four apart.

c looks like the way to get her live within the hour, and it is the only check here that can do
damage. The cast moves the error from the compiler to the first customer with an invoice.
Without `#`, with an ordinary field, it could even have worked for a while, with two versions of
the rules for half a cent in one program.
