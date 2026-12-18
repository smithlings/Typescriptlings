02_narrowing/02_nullish

The type predicate and the as const defaults were right, and the types even
agreed with the bug: || on a number | undefined still gives a number. But
|| treats 0, false and "" as missing, and here each is a choice a user
makes on purpose. ?? replaces only undefined and null, which is what "never
set" means.
