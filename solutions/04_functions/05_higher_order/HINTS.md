Hints for this exercise, from far to near. Take one at a time.

## Start with the type

unknown cannot be called, which is every compile error here. Each step
takes a string and returns a string.

## Then check the order

With the type fixed, the test runs and slug sees the spaces. compose runs
the steps from the last one to the first.

## Fold from the left

`reduceRight` hands each step the value so far, from the last element to the
first. Arrays also have a `reduce`, which starts at the first. Swap it in. Or write a loop: begin with
the input, and in each round replace the value by what the next step returns.
