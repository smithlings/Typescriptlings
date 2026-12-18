# Choose

Once your tests pass, the runner shows two versions of this module, A and
B. Both pass the same tests as yours. Read them, then answer below. Start
the first answer with A or B. There is no right answer and no score: what
you wrote first is kept, and the runner shows it next to what happened.

## The team adds a second card gateway with its own errors, and the dunning job must decide whether to retry a failed charge without looking at either gateway's errors. Which do you change, A or B?

B

## Why? One sentence.

B already has its own failure kinds on its own error class, so retrying is a one-line check.

## Ready? Write yes below once your answers are final.

yes
