import API from './api';

export const getPlans = async () => {
  const response = await API.get('/billing/plans');
  return response.data;
};

export const getMySubscription = async () => {
  const response = await API.get('/billing/subscription');
  return response.data.data;
};

export const createCheckoutSession = async ({ planId, billingCycle, paymentMode }) => {
  const response = await API.post('/billing/checkout', {
    planId,
    billingCycle,
    paymentMode,
  });
  return response.data;
};

export const cancelSubscription = async () => {
  const response = await API.post('/billing/cancel');
  return response.data;
};

export const submitContactMessage = async (payload) => {
  const response = await API.post('/billing/contact', payload);
  return response.data;
};

/**
 * Submit a PayHere HTML form checkout POST cleanly.
 */
export function submitPayHereForm(checkoutUrl, params) {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = checkoutUrl;

  Object.entries(params || {}).forEach(([key, value]) => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = key;
    input.value = String(value ?? '');
    form.appendChild(input);
  });

  document.body.appendChild(form);
  form.submit();
}
