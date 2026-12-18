Hints for this exercise, from far to near. Take one at a time.

## The cast is where it goes wrong

productsUnder returns the rows with `as unknown as Product[]`. Print one of
those rows and compare its keys with the Product interface.

## The checking code already exists

The file has a function that checks one row and builds a Product with the
right field names. Nothing calls it yet.

## Map instead of cast

Every row from all() should pass through that function before it is
returned. The cast then has nothing left to do.
