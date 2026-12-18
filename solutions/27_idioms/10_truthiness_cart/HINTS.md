Hints for this exercise, from far to near. Take one at a time.

## Which numbers are falsy

0 and NaN are falsy. Find each place where a number goes through ! or ||.

## What each check means to say

quantity || 1 means "1 if no quantity was given", but it also turns 0
into 1. !line.unitCents means "no usable price", but it also rejects free
items.

## Say it exactly

For an optional number, ?? falls back only for undefined (and null). For
"not a usable price", ask the number: is it finite, is it below zero?
