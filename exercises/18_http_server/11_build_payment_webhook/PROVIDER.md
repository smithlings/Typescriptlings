# How the payment provider calls you

We send each event as a POST to the address that you gave us:

```
POST /webhooks/payments
content-type: application/json
x-pay-time: 1790000000
x-pay-signature: 5f0c...e1

{ "id": "evt_81", "type": "payment.succeeded",
  "data": { "student": "S-204", "course": "Spanish B1", "amount": 120.0 } }
```

- `x-pay-time` is the moment of sending, in seconds since 1970.
- `x-pay-signature` is the HMAC-SHA256 of the time, a dot and the body, byte for
  byte as we sent them, in hex. The key is the secret that you got from us.
- Refuse a request whose time is more than five minutes away from yours. Somebody
  may have recorded it.
- `amount` is in euros.
- Answer with a 2xx status when the event is safe with you. We wait five seconds.
  After any other status, or none, we send the event again, for three days: with
  the same `id`, and with a new time and signature. Sometimes an event also
  comes twice although you answered.
- There are other types, such as `payment.refunded`, and new ones will come. Answer
  2xx to those that you do not need.
