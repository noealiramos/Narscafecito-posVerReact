const PAYMENT_OPTIONS = [
  { value: 'cash', label: 'Efectivo' },
  { value: 'card', label: 'Tarjeta' },
  { value: 'transfer', label: 'Transferencia' },
];

export default function PaymentMethodSelect({ value, disabled = false, onChange }) {
  return (
    <label className="payment-field">
      Metodo de pago
      <select value={value} onChange={(event) => onChange(event.target.value)} disabled={disabled}>
        {PAYMENT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
