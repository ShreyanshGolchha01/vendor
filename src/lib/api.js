const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

// Helper function to make API calls
async function request(endpoint, method = 'GET', body = null, token = null) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const options = {
    method,
    headers,
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, options);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}

//auth API calls
export const authAPI = {
  login: (email, password) =>
    request('/api/auth/login', 'POST', { email, password }),
  register: (name, email, phone, password, role) =>
    request('/api/auth/register', 'POST', { name, email, phone, password, role }),
};

// Shipments API calls
export const shipmentsAPI = {
  getAll: (token) => request('/api/shipments', 'GET', null, token),
  create: (data, token) => request('/api/shipments', 'POST', data, token),
  getById: (id, token) => request(`/api/shipments/${id}`, 'GET', null, token),
  updateStatus: (id, status, token, driverId = null) =>
    request(`/api/shipments/${id}/status`, 'PUT', { status, driverId }, token),
  getStats: (token) => request('/api/shipments/stats/dashboard', 'GET', null, token),
};

// Invoices API calls
export const invoicesAPI = {
  getAll: (token) => request('/api/invoices', 'GET', null, token),
  getByShipment: (shipmentId, token) =>
    request(`/api/invoices/shipment/${shipmentId}`, 'GET', null, token),
};

// Drivers API calls
export const driversAPI = {
  getAll: (token) => request('/api/drivers', 'GET', null, token),
  create: (data, token) => request('/api/drivers', 'POST', data, token),
};

// Vendors API calls
export const vendorsAPI = {
  getAll: (token) => request('/api/vendors', 'GET', null, token),
  create: (data, token) => request('/api/vendors', 'POST', data, token),
};
