export function formatPrice(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

export function formatDateTime(isoString) {
  return new Date(isoString).toLocaleString('en-CA', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function countItems(items) {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function pluralize(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}
