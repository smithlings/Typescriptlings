11_generics/03_keyof

When a function takes the name of a field, `keyof` lets the compiler check
it. The two steps that were meant to be careful, the cast and the `|| 0`,
removed the last chances to see an error. With the right type for the
column, neither is needed.
