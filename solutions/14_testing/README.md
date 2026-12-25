# Testing: tests that can fail

In this chapter the code is correct and you write the tests. A test is worth
something only if it fails when the code is wrong, so each exercise is graded
by breaking the code on purpose.

Next to each exercise sits a `mutants/` folder. Each file there is a copy of
the code with one bug planted, named on its first line. `grade.test.ts` runs
your test file once against each copy, and every run must fail. When one
passes, the runner prints the bug your tests missed. That is mutation
testing, done by hand: [Stryker](https://stryker-mutator.io) does it for real
projects.

What makes a test able to fail:

1. **Assert values you worked out by hand.** `assert.equal(total(cart),
   total(cart))` cannot fail. `assert.equal(total(cart), 4500)` can.
2. **Test the edges, not the middle.** Bugs live at zero, one, the limit, one
   under and one over. A shipping table tested only at 500 g says nothing
   about 1000 g.
3. **Name the rule in the title.** "an order of exactly the threshold ships
   free" says what broke when it fails. "works" does not.
4. **Check what was sent, not only what came back.** When the code calls a
   mailer or a payment API, pass a fake and assert its calls.
5. **Drive time, never wait for it.** A fake clock or `mock.timers` makes a
   test about a 30-second timeout run in a millisecond, the same way every
   time.
6. **Check the kind of failure.** `assert.throws(fn)` passes for any error,
   including a `TypeError` from a typo. Pass the class or a function that
   checks the fields.

Do not read `mutants/` before you write your tests. Write the tests from the
doc comment on the code, then let the grader tell you what you missed.

The last exercises are different. `07_first_flaky_test` has no code to fix:
you choose which check to run first. In `08_triage_pharmacy_tests` you judge
short tests by reading them. From 09 on the tests are written, and the code
under them is wrong or missing.
