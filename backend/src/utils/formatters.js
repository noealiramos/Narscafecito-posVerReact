export function formatProduct(product) {
  return {
    id: product._id.toString(),
    name: product.name,
    price: product.price,
    stock: product.stock,
    created_at: product.createdAt,
    updated_at: product.updatedAt,
  };
}

export function formatCustomer(customer) {
  return {
    id: customer._id.toString(),
    name: customer.name,
    phone_or_email: customer.phoneOrEmail,
    purchases_count: customer.purchasesCount,
    created_at: customer.createdAt,
    updated_at: customer.updatedAt,
  };
}

export function formatSaleItem(item) {
  return {
    product_id: item.productId.toString(),
    product_name: item.productNameSnapshot,
    quantity: item.quantity,
    unit_price: item.unitPriceSnapshot,
    line_total: item.lineTotal,
  };
}

export function formatSale(sale) {
  const items = sale.items.map(formatSaleItem);

  return {
    id: sale._id.toString(),
    sale_id: sale._id.toString(),
    customer_id: sale.customerId?.toString() || null,
    payment_method: sale.paymentMethod,
    items,
    subtotal: sale.subtotal,
    discount_percent: sale.discountPercent,
    discount_amount: sale.discountAmount,
    total: sale.total,
    ticket: {
      sale_id: sale._id.toString(),
      timestamp: sale.createdAt,
      store_name: 'Cafecito Feliz',
      items: sale.items.map((item) => ({
        name: item.productNameSnapshot,
        qty: item.quantity,
        unit_price: item.unitPriceSnapshot,
        line_total: item.lineTotal,
      })),
      subtotal: sale.subtotal,
      discount:
        sale.discountPercent > 0
          ? `${sale.discountPercent}% (-$${sale.discountAmount.toFixed(2)})`
          : 'Sin descuento',
      total: sale.total,
      payment_method: sale.paymentMethod,
    },
    created_at: sale.createdAt,
    updated_at: sale.updatedAt,
  };
}
