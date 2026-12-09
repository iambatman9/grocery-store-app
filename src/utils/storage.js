function read(storage, key, fallback) {
  try {
    const value = storage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

function write(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}

function remove(storage, key) {
  try {
    storage.removeItem(key);
  } catch {
    return;
  }
}

export function loadCart() {
  return read(localStorage, 'cart', []);
}

export function saveCart(items) {
  write(localStorage, 'cart', items);
}

export function getSavedOrderIds() {
  return read(localStorage, 'my-orders', []);
}

export function saveOrderId(id) {
  const ids = getSavedOrderIds().filter((savedId) => savedId !== id);
  write(localStorage, 'my-orders', [...ids, id].slice(-30));
}

export function getFavouriteIds() {
  return read(localStorage, 'favourites', []);
}

export function saveFavouriteIds(ids) {
  write(localStorage, 'favourites', ids);
}

export function loadCustomer() {
  return read(localStorage, 'customer', { customer_name: '', phone: '', address: '' });
}

export function saveCustomer(customer) {
  write(localStorage, 'customer', customer);
}

export function loadOwnerPin() {
  return read(sessionStorage, 'owner-pin', '');
}

export function saveOwnerPin(pin) {
  write(sessionStorage, 'owner-pin', pin);
}

export function clearOwnerPin() {
  remove(sessionStorage, 'owner-pin');
}
