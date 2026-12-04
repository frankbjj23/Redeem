// Completion of the flagged-issue review queue, never a prediction of relief.
export function reviewProgress(flags = []) {
  const total = flags.length;
  const verified = flags.filter(f => f.status === 'Verified by reviewer').length;
  const dismissed = flags.filter(f => f.status === 'Dismissed').length;
  const reviewed = verified + dismissed;
  const percentage = total === 0 ? 0 : reviewed === total ? 100 : Math.min(99, Math.round(reviewed / total * 100));
  return {total, reviewed, verified, dismissed, remaining: total - reviewed, percentage};
}
