// Another reasonable reading of loose.md: every unit that is not zero.
export function formatDuration(seconds) {
  const sign = seconds < 0 ? '-' : '';
  let rest = Math.abs(seconds);
  const parts = [];
  for (const [unit, size] of [['d', 86400], ['h', 3600], ['m', 60], ['s', 1]]) {
    const count = Math.floor(rest / size);
    rest -= count * size;
    if (count) parts.push(`${count}${unit}`);
  }
  return parts.length ? sign + parts.join(' ') : '0s';
}
