Ask for one hint at a time. They say how to look, never which line.

## Break the code in your head

Think of a few mistakes that somebody could make in `coupon.ts` next month, one for each field of
a coupon. Take each of them through the new file, and look for the line that would notice it.

## What does fast-check get to work with?

Read the limits of the two arbitraries and work out the largest basket and the smallest one.
Then follow one typical basket and one typical coupon through the whole file.

## What was there before?

The red lines of the diff belong to the change too. For each value that has gone, look for the
place where it is tried now.
