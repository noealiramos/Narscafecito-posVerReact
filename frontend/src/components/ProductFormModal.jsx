import { useEffect, useState } from 'react';

export default function ProductFormModal({ mode, product, error, isSubmitting, onCancel, onSubmit }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');

  useEffect(() => {
    setName(product?.name || '');
    setPrice(product ? String(product.price) : '');
    setStock(product ? String(product.stock) : '');
  }, [product]);

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({ name, price, stock });
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <form className="confirm-modal product-form-modal" role="dialog" aria-modal="true" onSubmit={handleSubmit}>
        <h2>{mode === 'edit' ? 'Editar producto' : 'Nuevo producto'}</h2>

        <label className="form-field">
          Nombre
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            disabled={isSubmitting}
          />
        </label>

        <label className="form-field">
          Precio
          <input
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            disabled={isSubmitting}
          />
        </label>

        <label className="form-field">
          Stock
          <input
            type="number"
            min="0"
            step="1"
            value={stock}
            onChange={(event) => setStock(event.target.value)}
            disabled={isSubmitting}
          />
        </label>

        {error && <p className="error-message">{error}</p>}

        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={onCancel} disabled={isSubmitting}>
            Cancelar
          </button>
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </form>
    </div>
  );
}
