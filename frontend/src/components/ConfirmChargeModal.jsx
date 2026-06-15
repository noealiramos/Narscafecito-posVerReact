export default function ConfirmChargeModal({
  subtotal,
  discountPercent = 0,
  discountAmount = 0,
  total,
  isSubmitting,
  onCancel,
  onConfirm,
}) {
  return (
    <div className="modal-backdrop" role="presentation">
      <section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
        <h2 id="confirm-title">Confirmar cobro</h2>
        <p>Se procedera a realizar el cobro. Esta seguro(a)?</p>
        {discountPercent > 0 && (
          <p>
            Subtotal: ${subtotal.toFixed(2)} | Descuento {discountPercent}%: -${discountAmount.toFixed(2)}
          </p>
        )}
        <p className="confirm-total">Total: ${total.toFixed(2)}</p>

        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={onCancel} disabled={isSubmitting}>
            Cancelar
          </button>
          <button type="button" onClick={onConfirm} disabled={isSubmitting}>
            {isSubmitting ? 'Cobrando...' : 'Confirmar cobro'}
          </button>
        </div>
      </section>
    </div>
  );
}
