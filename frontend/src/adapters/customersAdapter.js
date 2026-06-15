export function getCustomersList(response) {
  if (Array.isArray(response)) {
    return response;
  }

  return Array.isArray(response?.data) ? response.data : [];
}

export function getExpectedDiscount(purchasesCount = 0) {
  const count = Number(purchasesCount) || 0;

  if (count >= 8) {
    return 15;
  }

  if (count >= 4) {
    return 10;
  }

  if (count >= 1) {
    return 5;
  }

  return 0;
}

export function buildCustomerPayload({ name, phoneOrEmail }) {
  return {
    name: name.trim(),
    phone_or_email: phoneOrEmail.trim(),
  };
}
