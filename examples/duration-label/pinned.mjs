// Written from pinned.md.
export function formatDuration(seconds) {
  if (seconds < 0) throw new RangeError('seconds must not be negative');
  const total = Math.floor(seconds / 60);
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (!hours) return `${minutes}m`;
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
}
