Teams want to switch rules off in their hook config, and to see which rule
fired. `checkMessage` takes an optional second argument,
`{ off: ["subject-period"] }`, and skips the rules named there. Every
problem starts with its rule id:

    subject-length: subject is 81 characters, max 72

The ids are subject-length, subject-period, blank-line and body-length.
