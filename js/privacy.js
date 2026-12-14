export function aliases(blur) {
  const friends = new Map(),
    accounts = new Map();
  function alias(map, n, label) {
    if (!blur) return n;
    if (!map.has(n)) map.set(n, label + ' ' + (map.size + 1));
    return map.get(n);
  }
  return {
    name: (n, self = false) => (self && blur ? 'You' : alias(friends, n, 'Friend')),
    account: (n) => alias(accounts, n, 'Account'),
  };
}
