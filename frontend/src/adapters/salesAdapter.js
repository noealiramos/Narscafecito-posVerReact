export function buildSalePayload({ cartItems, paymentMethod, selectedCustomer }) {
  return {
    customer_id: selectedCustomer?.id || null,
    payment_method: paymentMethod,
    items: cartItems.map((item) => ({
      product_id: item.product.id,
      quantity: item.quantity,
    })),
  };
}

export function getSaleId(sale) {
  return sale?.sale_id || sale?.id || sale?.ticket?.sale_id || 'Sin id';
}
