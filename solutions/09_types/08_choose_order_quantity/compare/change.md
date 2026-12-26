Two things change for the spring sale. The starter set and `fromPage` stay the same.

**Gift sets.** A colleague writes three of them into the code, in a new function `giftSet`:

- "balcony" is 12 IVY-3 and 4 SOIL-1.
- "herbs" is 6 MINT-1 and 6 THYME-2.
- "pond" is 3 LILY-9.

**A stock.** `reserve(stock, sku, quantity)` returns a stock with that many plants less. The page
calls it through `reserveFromPage`, with what the customer typed. Soon the people at the phone
will call it too. A quantity of minus 3 would put plants into the stock that nobody has.
