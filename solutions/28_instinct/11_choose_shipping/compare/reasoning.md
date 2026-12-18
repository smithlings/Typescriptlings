# How each design coped

{a} is one function that reads top to bottom. The change is about how two
rules interact, and in {a} both rules sit three lines apart, so the edit
names the interaction once ("free") and uses it twice. Nothing else moved.

{b} is a pipeline of rules, each seeing only the price so far. That shape
assumes the rules do not care about each other. The new rule does: the
express fee depends on whether the free rule fired, which the price
cannot say (0 could mean free, or a zone that costs nothing). So the
express rule now repeats the free rule's condition, and the two can drift.

{b} would win if the rules multiplied and stayed independent: a dozen
surcharges and promotions switched on per market, listed in config, or
shown to the customer one line per rule ("express fee: 10.00"). Then the
named, ordered list earns its keep. For three rules that talk to each
other, the plain function is cheaper to change.
