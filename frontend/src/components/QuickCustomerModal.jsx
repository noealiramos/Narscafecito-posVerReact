export default function QuickCustomerModal({
  name,
  phoneOrEmail,
  error,
  isSubmitting,
  onNameChange,
  onPhoneOrEmailChange,
  onCancel,
  onSubmit,
}) {
  return (
    <div className="modal-backdrop" role="presentation">
      <form className="confirm-modal" role="dialog" aria-modal="true" onSubmit={onSubmit}>
        <h2>Nuevo cliente</h2>

        <label className="form-field">
          Nombre
          <input
            type="text"
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
            placeholder="Nombre del cliente"
            disabled={isSubmitting}
          />
        </label>

        <label className="form-field">
          Email o telefono
          <input
            type="text"
            value={phoneOrEmail}
            onChange={(event) => onPhoneOrEmailChange(event.target.value)}
            placeholder="correo@ejemplo.com o +525512345678"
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
