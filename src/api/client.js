export const BASE_URL = 'http://10.106.40.190:3000';

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  getProducts: () => request('/products'),
  getProduct: (id) => request(`/products/${id}`),
  getComments: (productId) =>
    request(productId ? `/comments?productId=${productId}` : '/comments'),
  createComment: (comment) =>
    request('/comments', { method: 'POST', body: JSON.stringify(comment) }),
  getOrders: () => request('/orders'),
  createOrder: (order) =>
    request('/orders', { method: 'POST', body: JSON.stringify(order) }),
};

export const getProducts = api.getProducts;
export const getProduct = api.getProduct;
export const getComments = api.getComments;
export const postComment = api.createComment;
export const createOrder = api.createOrder;
