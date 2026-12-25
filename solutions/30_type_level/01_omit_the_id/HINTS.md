Hints for this exercise, from far to near. Take one at a time.

## Look at the type, not at the code

Hover over `New<Payment>` in your editor. Which fields are left? Then do the same
with `Batch<Payment>`, and count how many kinds of list it is.

## Why the card number is gone

`Omit` asks for the keys of the whole type first. The keys of "one of three shapes" are
only the ones that all three have. So the id has to be taken out of each shape alone,
before the shapes come together again.

## A conditional type can go through the shapes

When T is a union and stands alone before `extends`, the compiler asks the question for
every member and joins the answers:

    type Boxed<T> = T extends unknown ? { box: T } : never;
    // Boxed<string | number> is { box: string } | { box: number }

For one of the two types here this is what you want. For the other one it is what
goes wrong.

## How to keep the shapes together

Ask yourself what the question in `Batch` is for: only things with an id may go in. A type
parameter can say that itself, as in 11_generics/02_constraints. Then no question is left, and nothing
goes through the shapes. If a type really needs the question, brackets on both sides
keep the shapes together: `[T] extends [{ id: string }]`.
