export function calculateDiscount(purchasesCount = 0) {
  if (purchasesCount >= 8) {
    return 15;
  }

  if (purchasesCount >= 4) {
    return 10;
  }

  if (purchasesCount >= 1) {
    return 5;
  }

  return 0;
}
