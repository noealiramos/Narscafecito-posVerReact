import { getExpectedDiscount } from '../adapters/customersAdapter';

export default function SelectedCustomerCard({ customer, isAuthenticated = false, onChange, onRemove }) {
  if (!customer) {
    return (
      <section className="customer-card">
        <h3>Venta sin cliente</h3>
        <p>Descuento esperado: 0%</p>
        <button type="button" onClick={onChange}>
          Buscar cliente
        </button>
      </section>
    );
  }

  return (
    <section className="customer-card selected">
      <div>
        <h3>Cliente seleccionado</h3>
        <strong>{customer.name}</strong>
        <p>{customer.phone_or_email}</p>
        <p>Compras: {customer.purchases_count ?? 0}</p>
        <p>Descuento esperado: {getExpectedDiscount(customer.purchases_count)}%</p>
      </div>

      <div className="customer-actions">
        <button type="button" onClick={onChange}>
          Cambiar cliente
        </button>
        <button type="button" className="secondary-button" onClick={onRemove} disabled={!isAuthenticated}>
          Quitar cliente
        </button>
      </div>
    </section>
  );
}
