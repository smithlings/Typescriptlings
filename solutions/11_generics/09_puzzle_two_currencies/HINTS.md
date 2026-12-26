Hints for this exercise, from far to near. Take one at a time.

## What does the compiler know?

For each of these write down the type of its currency: `money("EUR", 500)`, an entry of a mixed
list, an amount from the database. An amount can only carry this knowledge if
its type has a place for it.

## Your first version lets something through

Hover over `add` in the call that should not compile. What did the compiler put in for the type
parameter? "EUR" | "USD" is a currency too, as far as it is concerned, and then both amounts fit.

## Say what is allowed

Two things are allowed: euros with euros, and dollars with dollars. "Something with the same
thing" is more than that. 25_library_design/04_overloads_unions comes later, but the idea is
small: a function can have several lines that say how it may be called, above the one with the body.
A call has to fit one of these lines as a whole.

    function pad(value: string): string;
    function pad(value: number): number;
    function pad(value: string | number): string | number { ... }

## The mixed list

`totalOf` does not have to add amounts. It picks those of one currency and adds their cents.
