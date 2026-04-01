
export function generateOrderNumber() {
  const stamp = Date.now().toString().slice(-8);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `TXT${stamp}${rand}`;
}

export function calculateSubtotal(items = []) {
  return items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);
}
