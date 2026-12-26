Hints for this exercise, from far to near. Take one at a time.

## Two functions, two different problems

Read the type errors one function at a time. One function turns away a
caller whose argument type is a union. The other makes callers deal with a
return type that is wider than what they asked for.

## How a call picks a signature

With overloads, TypeScript tries each signature in turn and needs one that
accepts the argument as typed. The implementation signature is not one of
them; callers never see it.

## Which tool for which job

When every input gives the same kind of result, one signature with a union
parameter is enough. When the kind of result follows the kind of input,
list one signature per input above the implementation.
