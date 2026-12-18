13_async_control/05_timeouts

The race returned as soon as the file was read, but the timer behind the
timeout kept running. Here it did more than keep the process alive: its
callback logged a slow-disk warning for every download, slow or not. Keeping
the timer's id and clearing it in a finally stops both.
