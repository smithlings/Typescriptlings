After a supplier price change, a nightly job re-prices every saved cart
and emails customers whose total went up. It must use exactly the rules a
quote uses, and it already holds typed lines, not a request body.

Export from cart.ts:

    Line                                  { sku, unitCents, qty }
    quoteTotal(lines: readonly Line[]): number

quoteTotal(lines) equals the totalCents that handleQuote({ lines }) shows.
