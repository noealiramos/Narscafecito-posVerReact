import { getExpectedDiscount } from '../adapters/customersAdapter';
import SelectedCustomerCard from './SelectedCustomerCard';

export default function CustomerSearch({
  selectedCustomer,
  isAuthenticated,
  isSearchOpen,
  query,
  customers,
  isLoading,
  error,
  onOpenSearch,
  onCloseSearch,
  onQueryChange,
  onSelectCustomer,
  onRemoveCustomer,
  onOpenNewCustomer,
}) {
  return (
    <section className="customer-section">
      <SelectedCustomerCard
        customer={selectedCustomer}
        isAuthenticated={isAuthenticated}
        onChange={onOpenSearch}
        onRemove={onRemoveCustomer}
      />

      <button type="button" className="secondary-button full-width-button" onClick={onOpenNewCustomer}>
        Nuevo cliente
      </button>

      {isSearchOpen && (
        <div className="customer-search-panel">
          <div className="section-heading compact-heading">
            <h3>Buscar cliente</h3>
            <button type="button" className="link-button" onClick={onCloseSearch}>
              Cerrar
            </button>
          </div>

          <label className="search-field">
            Nombre, email o telefono
            <input
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Buscar cliente..."
            />
          </label>

          {isLoading && <p>Buscando clientes...</p>}
          {error && <p className="error-message">{error}</p>}

          {!isLoading && !error && query.trim() && customers.length === 0 && (
            <p className="empty-state">No se encontraron clientes.</p>
          )}

          {!isLoading && !error && customers.length > 0 && (
            <div className="customer-results">
              {customers.map((customer) => (
                <button
                  type="button"
                  className="customer-result"
                  key={customer.id}
                  onClick={() => onSelectCustomer(customer)}
                >
                  <strong>{customer.name}</strong>
                  <span>{customer.phone_or_email}</span>
                  <span>
                    Compras: {customer.purchases_count ?? 0} | Descuento esperado:{' '}
                    {getExpectedDiscount(customer.purchases_count)}%
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
