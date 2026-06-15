export default function CartItem({ item, isAuthenticated = false, onIncrease, onDecrease, onRemove }) {
  const { product, quantity } = item;
  const lineTotal = Number(product.price) * quantity;
  const reachedStock = quantity >= Number(product.stock);

  return (
    <article className="cart-item">
      <div>
        <h4>{product.name}</h4>
        <p>
          ${Number(product.price).toFixed(2)} x {quantity} = ${lineTotal.toFixed(2)}
        </p>
        <p>Stock disponible: {product.stock}</p>
      </div>

      <div className="quantity-controls" aria-label={`Cantidad de ${product.name}`}>
        <button type="button" onClick={() => onDecrease(product.id)} disabled={!isAuthenticated || quantity <= 1}>
          -
        </button>
        <span>{quantity}</span>
        <button type="button" onClick={() => onIncrease(product.id)} disabled={!isAuthenticated || reachedStock}>
          +
        </button>
        <button type="button" className="link-button" onClick={() => onRemove(product.id)} disabled={!isAuthenticated}>
          Quitar
        </button>
      </div>
    </article>
  );
}
