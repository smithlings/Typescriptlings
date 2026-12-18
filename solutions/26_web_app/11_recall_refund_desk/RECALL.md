09_types/04_branded_types

The handler passed (customer, order) to a method that takes (order,
customer). Both ids were plain string aliases, so it compiled, and every
refund looked up a customer id as an order and answered 404. Branding the
two ids turns the swap into a compile error at the call, which is where
URL params, form fields and database rows full of strings meet.
