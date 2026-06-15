export default function ProductCard({ product, cartQuantity = 0, isAuthenticated = false, onAdd }) {
  const stock = Number(product.stock) || 0;
  const isOutOfStock = stock <= 0;
  const reachedStock = cartQuantity >= stock;
  const isDisabled = !isAuthenticated || isOutOfStock || reachedStock;

  return (
    <article className="product-card">
      <div>
        <h3>{product.name}</h3>
        <strong>${Number(product.price).toFixed(2)}</strong>
        <p>{stock} disponible(s)</p>
        {cartQuantity > 0 && <p>En carrito: {cartQuantity}</p>}
      </div>

      <button type="button" onClick={() => onAdd(product)} disabled={isDisabled}>
        {!isAuthenticated ? 'Login requerido' : isOutOfStock ? 'Sin stock' : reachedStock ? 'Stock maximo' : 'Agregar'}
      </button>
    </article>
  );
}
