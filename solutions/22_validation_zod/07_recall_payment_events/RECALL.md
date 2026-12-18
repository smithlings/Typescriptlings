02_narrowing/05_exhaustive_never

The schema grew a third event, and z.infer grew the type with it, but the
switch in describe had a default that caught anything new and called it
"Payment updated". With a case for disputes and a never check in the
default, the next event the provider adds is a compile error here.
