# Recall exercises

An idea learned once and never met again fades. A recall exercise brings
back a mistake from an earlier chapter, at least three chapters back, in
the later chapter's setting. The learner is not told which idea it is:
working that out is the practice.

## The rules

- One per chapter from 08_json to 29_tooling, as the chapter's last
  exercise, after the mixed one. It is named `NN_recall_<setting>`. The
  setting says what the code does ("order_export", "webhook_signature"),
  never the idea it recalls.
- 31_beyond_rest has none, because each of its parts can be done alone.
- 32_latest has none, because its exercises move on every release. The last
  chapter, 33_on_your_own, has none either, because each exercise there needs
  many chapters.
- The header describes the code and its job, says that an idea from an
  earlier chapter is wrong in it, and ends with a `Done when:` paragraph.
  It does not name the idea, the chapter or the fix.
- The bug is the recalled idea in this chapter's own domain: a `reduce`
  with no start value in a JSON export, not in an array exercise. The rest
  of the code is correct and uses this chapter's tools.
- `PREDICT.md` asks "## Which idea from an earlier chapter do you think
  this is?" and "## Where in the code?", then the ready line. The runner
  runs no test until both are answered.
- Once the tests pass, the runner prints the answers from
  `solutions/<path>/PREDICT.md`, and then `solutions/<path>/RECALL.md`. The
  answers name the idea in a few words and the place in the code. RECALL.md
  names the recalled exercise, explains the idea, and says what made it hard
  to see here.
- The first hint gives only the symptom. Test messages say what happened,
  not which idea it is.

## The plan

The gap between learning and recall grows through the course.

| Chapter               | Exercise                     | Recalls                          |
| --------------------- | ---------------------------- | -------------------------------- |
| 08_json               | 11_recall_order_export       | 05_arrays/05_reduce_empty        |
| 09_types              | 13_recall_notification_prefs | 02_narrowing/02_nullish          |
| 10_errors             | 12_recall_status_codes       | 07_maps_sets/02_missing_keys     |
| 11_generics           | 12_recall_csv_columns        | 03_loops/04_loop_closures        |
| 12_promises           | 12_recall_bulk_mailer        | 04_functions/04_this_binding     |
| 13_async_control      | 15_recall_upload_slots       | 10_errors/06_finally             |
| 14_testing            | 10_recall_slow_test_report   | 05_arrays/02_sort_numbers        |
| 15_modules            | 10_recall_exports_writer     | 08_json/05_undefined_vs_null     |
| 16_compiler_config    | 10_recall_build_flags        | 01_basics/03_parse_numbers       |
| 17_http_client        | 15_recall_webhook_signature  | 12_promises/01_forgotten_await   |
| 18_http_server        | 18_recall_auth_middleware    | 10_errors/01_catch_unknown       |
| 19_databases          | 18_recall_order_lines        | 05_arrays/01_references          |
| 20_stdlib_modern      | 14_recall_report_download    | 13_async_control/05_timeouts     |
| 21_validation_arktype | 08_recall_invoice_cache      | 08_json/02_dates                 |
| 22_validation_zod     | 12_recall_payment_events     | 02_narrowing/05_exhaustive_never |
| 23_ecosystem          | 12_recall_status_page        | 12_promises/03_all_settled       |
| 24_architecture       | 17_recall_report_cache       | 07_maps_sets/05_object_keys      |
| 25_library_design     | 17_recall_request_defaults   | 06_objects_classes/02_readonly   |
| 26_web_app            | 17_recall_display_name       | 01_basics/05_graphemes           |
| 27_idioms             | 15_recall_release_notes      | 03_loops/01_for_of               |
| 28_instinct           | 18_recall_slow_queries       | 11_generics/03_keyof             |
| 29_tooling            | 16_recall_check_runner       | 13_async_control/01_abort_signal |

Update this table when an exercise is added, moved or renumbered. Round
two, below, adds a second recall to 14 of these chapters.

## Round two

Round one asks whether the learner can use an idea again. Round two asks
whether it stuck. Each exercise recalls an idea that round one did not
use, and gives less help:

- the header states the symptom as a user or operator would report it
  ("the release job hangs"), not that an earlier idea is wrong, and names
  no idea or chapter;
- the first hint names the symptom only, like round one;
- the code is in a different domain from the original exercise and fails
  in a different shape (a handler instead of a function, a SQL row instead
  of an array);
- it takes the last number of its chapter, after round one's recall, so
  the chapter still ends with a recall exercise. `RECALL.md` names the
  original exercise.

| Chapter               | Exercise                  | Recalls                                 |
| --------------------- | ------------------------- | --------------------------------------- |
| 12_promises           | 13_recall_activity_feed   | 05_arrays/03_to_sorted                  |
| 13_async_control      | 16_recall_room_locks      | 07_maps_sets/01_map_vs_object           |
| 14_testing            | 11_recall_account_balance | 01_basics/04_money_cents                |
| 16_compiler_config    | 11_recall_compile_jobs    | 04_functions/02_options_object          |
| 18_http_server        | 19_recall_order_lookup    | 10_errors/02_cause                      |
| 19_databases          | 19_recall_chat_history    | 08_json/04_bigint                       |
| 20_stdlib_modern      | 15_recall_rate_files      | 12_promises/04_return_await             |
| 21_validation_arktype | 09_recall_receipt_emails  | 02_narrowing/03_optional_chaining       |
| 23_ecosystem          | 13_recall_search_reindex  | 13_async_control/03_bounded_concurrency |
| 25_library_design     | 18_recall_signal_client   | 13_async_control/09_listener_leak       |
| 26_web_app            | 18_recall_refund_desk     | 09_types/04_branded_types               |
| 27_idioms             | 16_recall_payroll_hours   | 12_promises/02_promise_all              |
| 28_instinct           | 19_recall_night_points    | 19_databases/05_transactions            |
| 29_tooling            | 17_recall_console_scan    | 03_loops/03_labels                      |

If an exercise is inserted before a recall directory, renumber the
directory in both trees and update both tables. The runner saves hints, predictions and
stage snapshots under the full name of an exercise, with its number, and does not move
them. After a renumbering they stay under the old name: for the learner the exercise
starts again with the first hint and without saved predictions. The learner's code is not
touched by this.
