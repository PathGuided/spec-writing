# Duration label (pinned)

Add `formatDuration(seconds)`. It returns a short label in hours and whole minutes.

- Round down to the minute. Never show seconds.
- Leave out a part that is zero. When both are zero, return `0m`.
- Hours keep counting past 24. There is no day part.
- A negative number throws a `RangeError`.

| Input | Result | Tempting wrong answer |
| --- | --- | --- |
| `0` | `0m` | an empty string |
| `45` | `0m` | `45s`, or an empty string |
| `90` | `1m` | `1m 30s`, or `2m` |
| `3599` | `59m` | `1h` |
| `3600` | `1h` | `1h 0m` |
| `3900` | `1h 5m` | |
| `90000` | `25h` | `1d 1h` |
| `-60` | throws `RangeError` | `-1m`, or an empty string |
