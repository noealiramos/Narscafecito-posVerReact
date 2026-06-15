export default function ConfirmDeleteModal({ product, error, isSubmitting, onCancel, onConfirm }) {
  return (
    <div className="modal-backdrop" role="presentation">
      <section className="confirm-modal" role="dialog" aria-modal="true">
        <h2>Eliminar producto</h2>
        <p>
          Se eliminara el producto <strong>{product?.name}</strong>. Esta seguro(a)?
        </p>

        {error && <p className="error-message">{error}</p>}

        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={onCancel} disabled={isSubmitting}>
            Cancelar
          </button>
          <button type="button" onClick={onConfirm} disabled={isSubmitting}>
            {isSubmitting ? 'Eliminando...' : 'Confirmar eliminacion'}
          </button>
        </div>
      </section>
    </div>
  );
}
