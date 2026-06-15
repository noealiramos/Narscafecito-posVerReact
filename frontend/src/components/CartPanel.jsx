import CartItem from './CartItem';
import PaymentMethodSelect from './PaymentMethodSelect';

export default function CartPanel({
  cartItems,
  paymentMethod,
  subtotal,
  discountPercent = 0,
  discountAmount = 0,
  total,
  isSubmitting,
  isAuthenticated,
  saleError,
  onIncrease,
  onDecrease,
  onRemove,
  onPaymentMethodChange,
  onRequestSubmitSale,
}) {
  return (
    <aside className="cart-panel">
      <h3>Venta actual</h3>

      {cartItems.length === 0 ? (
        <p className="empty-state">Agrega productos del catalogo para empezar la venta.</p>
      ) : (
        <div className="cart-list">
          {cartItems.map((item) => (
            <CartItem
              key={item.product.id}
              item={item}
              isAuthenticated={isAuthenticated}
              onIncrease={onIncrease}
              onDecrease={onDecrease}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}

      <PaymentMethodSelect value={paymentMethod} onChange={onPaymentMethodChange} disabled={!isAuthenticated} />

      <div className="totals-panel">
        <div>
          <span>Subtotal</span>
          <strong>${subtotal.toFixed(2)}</strong>
        </div>
        {discountPercent > 0 && (
          <div>
            <span>Descuento {discountPercent}%</span>
            <strong>-${discountAmount.toFixed(2)}</strong>
          </div>
        )}
        <div>
          <span>Total</span>
          <strong>${Number(total ?? subtotal).toFixed(2)}</strong>
        </div>
      </div>

      {saleError && <p className="error-message">{saleError}</p>}

      <button type="button" onClick={onRequestSubmitSale} disabled={!isAuthenticated || cartItems.length === 0 || isSubmitting}>
        {isSubmitting ? 'Cobrando...' : `Cobrar $${Number(total ?? subtotal).toFixed(2)}`}
      </button>
    </aside>
  );
}
