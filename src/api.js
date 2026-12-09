async function request(path, { headers, ...options } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...headers },
    });
  } catch {
    throw new Error('Cannot reach the store right now. Check your connection and try again.');
  }

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.error || 'Something went wrong. Please try again.');
    error.status = response.status;
    throw error;
  }
  return body;
}

export function getCategories() {
  return request('/categories');
}

export function getCategory(slug) {
  return request(`/categories/${slug}`);
}

export function getPopularProducts() {
  return request('/products?popular=1');
}

export function getProduct(id) {
  return request(`/products/${id}`);
}

export function searchProducts(text) {
  return request(`/products?q=${encodeURIComponent(text)}`);
}

export function getProductsByIds(ids) {
  return request(`/products?ids=${ids.join(',')}`);
}

export function placeOrder(order) {
  return request('/orders', { method: 'POST', body: JSON.stringify(order) });
}

export function getOrder(id) {
  return request(`/orders/${id}`);
}

export function getOrdersByIds(ids) {
  return request(`/orders?ids=${ids.join(',')}`);
}

export function getOwnerOrders(pin) {
  return request('/owner/orders', { headers: { 'x-owner-pin': pin } });
}

export function getOwnerProducts(pin) {
  return request('/owner/products', { headers: { 'x-owner-pin': pin } });
}

export function updateProductStock(pin, id, inStock) {
  return request(`/owner/products/${id}`, {
    method: 'PATCH',
    headers: { 'x-owner-pin': pin },
    body: JSON.stringify({ in_stock: inStock }),
  });
}

export function updateOrderStatus(pin, id, status) {
  return request(`/owner/orders/${id}`, {
    method: 'PATCH',
    headers: { 'x-owner-pin': pin },
    body: JSON.stringify({ status }),
  });
}
