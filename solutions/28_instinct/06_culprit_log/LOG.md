# Debugging log

One entry per attempt. Copy the block below for each one. Write the
hypothesis before you run anything.

## 1. Tier pricing is off at the boundary

### Hypothesis

acme is low and crosses the 1000-unit tier. If priceTiers bills the
boundary unit at the wrong rate, every customer over 1000 calls is off.

### Test

Read the diff in the failing test: acme has api_calls=1200, want 1700.
The units are already wrong before any price is computed.

### Result

Not pricing. The units are wrong, so events go missing earlier.

### Dead ends

Worked out priceTiers(1700) by hand (2700 cents) before noticing the
unit count itself was off. Wasted on the wrong stage.

## 2. inPeriod drops events at the edges

### Hypothesis

500 units are missing for acme and one seat for globex. Maybe the period
filter drops events, for example by comparing in local time.

### Test

Logged the length of inPeriod(parseFeed(feed), from, to): 11 events, the
12 lines minus the comment and evt_10 from November. Correct.

### Result

The filter is right. The loss is after inPeriod.

### Dead ends

Checked parseFeed too: it returns 12 events, including both copies of
evt_2. Parsing is fine.

## 3. Deduplication removes real events

### Hypothesis

dedupeRetries should drop only the repeated evt_2. The missing events
(evt_2's 500 and evt_9's seat) both repeat another event's units.

### Test

Logged dedupeRetries' output: 9 events, want 10. evt_2 and evt_9 were
dropped, and both share customer, meter and units with an earlier event.

### Result

Found it. The key is built from the event's contents, not its id, so two
different events with the same numbers count as one retry. Keyed on the
id, and the statements match.

### Dead ends

Suspected peakStorage first, since it also throws events away, but it
only touches storage_gb and the lost events were api_calls and seats.
