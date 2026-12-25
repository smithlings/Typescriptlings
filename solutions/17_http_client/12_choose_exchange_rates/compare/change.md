Guests can pay in their own currency. `charge(euroCents, currency)` gives the amount for
the card, in hundredths of that currency, as the bank wants them. As before, there are only
currencies with two decimals.

- The rate is from the last hour. A payment with an older one is a loss for somebody,
  and in August it would have been two days of them.
- Without such a rate, `charge` rejects, and the guest is asked to pay in euros.

The labels stay as they are.
