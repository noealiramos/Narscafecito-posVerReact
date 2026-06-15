import { useEffect, useMemo, useState } from 'react';
import { createCustomer, getCustomers } from '../api/customersApi';
import { buildCustomerPayload, getExpectedDiscount, getCustomersList } from '../adapters/customersAdapter';
import CoffeeBeanIcon from '../components/CoffeeBeanIcon';
import QuickCustomerModal from '../components/QuickCustomerModal';

const CUSTOMERS_LIMIT = 10;

function getErrorMessage(error) {
  const details = Array.isArray(error?.payload?.details)
    ? error.payload.details.map((detail) => detail.message || JSON.stringify(detail)).join(' ')
    : '';

  if (error?.status === 401) {
    return 'Sesion invalida o faltante. Inicia sesion nuevamente.';
  }

  if (error?.status === 403) {
    return 'Tu rol no tiene permiso para consultar o registrar clientes.';
  }

  if (error?.status === 409) {
    return details || 'Ya existe un cliente con ese email o telefono.';
  }

  return details || error?.message || 'No se pudo completar la accion.';
}

function validateCustomerForm({ name, phoneOrEmail }) {
  const trimmedName = name.trim();
  const trimmedContact = phoneOrEmail.trim();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact);
  const isPhone = /^\+\d+$/.test(trimmedContact);

  if (!trimmedName) {
    return 'El nombre es obligatorio.';
  }

  if (trimmedName.length < 2 || trimmedName.length > 100) {
    return 'El nombre debe tener entre 2 y 100 caracteres.';
  }

  if (!trimmedContact) {
    return 'El email o telefono es obligatorio.';
  }

  if (!isEmail && !isPhone) {
    return 'El contacto debe ser un email valido o un telefono que inicie con +.';
  }

  return '';
}

export default function CustomersPage({ user }) {
  const [customers, setCustomers] = useState([]);
  const [meta, setMeta] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhoneOrEmail, setCustomerPhoneOrEmail] = useState('');
  const [formError, setFormError] = useState('');

  const canAccessCustomers = user?.role === 'admin' || user?.role === 'seller';

  async function loadCustomers(params = {}) {
    if (!canAccessCustomers) {
      setCustomers([]);
      setMeta({});
      setError('');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await getCustomers({ limit: CUSTOMERS_LIMIT, ...params });
      setCustomers(getCustomersList(response));
      setMeta({
        total: response.total,
        page: response.page,
        limit: response.limit,
        totalPages: response.total_pages,
      });
    } catch (customersError) {
      setError(getErrorMessage(customersError));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const query = searchTerm.trim();
    const timeoutId = setTimeout(() => {
      loadCustomers(query ? { q: query, page } : { page });
    }, 250);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, page, canAccessCustomers]);

  const accessMessage = useMemo(() => {
    if (canAccessCustomers) {
      return '';
    }

    return 'Inicia sesion como admin o seller para consultar clientes.';
  }, [canAccessCustomers]);

  function openCreateModal() {
    if (!canAccessCustomers) {
      setError('Inicia sesion como admin o seller para registrar clientes.');
      return;
    }

    setFormError('');
    setCustomerName('');
    setCustomerPhoneOrEmail('');
    setIsModalOpen(true);
  }

  async function handleCreateCustomer(event) {
    event.preventDefault();
    const validationError = validateCustomerForm({
      name: customerName,
      phoneOrEmail: customerPhoneOrEmail,
    });

    if (validationError) {
      setFormError(validationError);
      return;
    }

    setIsCreating(true);
    setFormError('');
    setSuccessMessage('');

    try {
      await createCustomer(
        buildCustomerPayload({
          name: customerName,
          phoneOrEmail: customerPhoneOrEmail,
        })
      );

      setIsModalOpen(false);
      setCustomerName('');
      setCustomerPhoneOrEmail('');
      setSuccessMessage('Cliente creado correctamente.');
      await loadCustomers(searchTerm.trim() ? { q: searchTerm.trim(), page } : { page });
    } catch (createError) {
      setFormError(getErrorMessage(createError));
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <section className="page-section">
      <div className="section-heading">
        <div>
          <h2 className="heading-title">
            <CoffeeBeanIcon className="heading-bean" />
            Clientes
          </h2>
          <p>Consulta clientes registrados y sus compras acumuladas.</p>
        </div>

        {canAccessCustomers && (
          <button type="button" onClick={openCreateModal}>
            Nuevo cliente
          </button>
        )}
      </div>

      {accessMessage && <p className="session-required-message">{accessMessage}</p>}
      {successMessage && <p className="session-banner">{successMessage}</p>}

      {canAccessCustomers && (
        <>
          <label className="search-field">
            Buscar clientes
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setPage(1);
              }}
              placeholder="Buscar por nombre, email o telefono..."
            />
          </label>

          {isLoading && <p>Cargando clientes...</p>}
          {error && <p className="error-message">{error}</p>}

          {!isLoading && !error && (
            <>
              <div className="admin-products-list">
                <div className="admin-product-row customer-row header-row">
                  <span>Cliente</span>
                  <span>Contacto</span>
                  <span>Compras</span>
                  <span>Descuento esperado</span>
                </div>

                {customers.map((customer) => (
                  <article className="admin-product-row customer-row" key={customer.id}>
                    <div>
                      <strong>{customer.name}</strong>
                      <small>ID: {customer.id}</small>
                    </div>
                    <span>{customer.phone_or_email}</span>
                    <span>{customer.purchases_count ?? 0}</span>
                    <span>{getExpectedDiscount(customer.purchases_count)}%</span>
                  </article>
                ))}
              </div>

              {customers.length === 0 && <p className="empty-state">No hay clientes para mostrar.</p>}

              <div className="meta-row pagination-row">
                <span>Total de clientes: {meta.total ?? '-'}</span>
                <span>Pagina actual: {meta.page ?? '-'}</span>
                <span>Total de paginas: {meta.totalPages ?? '-'}</span>
                <span>Limite actual: {meta.limit ?? CUSTOMERS_LIMIT}</span>
                <div className="pagination-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
                    disabled={(meta.page ?? page) <= 1 || isLoading}
                  >
                    Anterior
                  </button>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setPage((currentPage) => currentPage + 1)}
                    disabled={(meta.page ?? page) >= (meta.totalPages ?? 1) || isLoading}
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            </>
          )}
        </>
      )}

      {isModalOpen && (
        <QuickCustomerModal
          name={customerName}
          phoneOrEmail={customerPhoneOrEmail}
          error={formError}
          isSubmitting={isCreating}
          onNameChange={setCustomerName}
          onPhoneOrEmailChange={setCustomerPhoneOrEmail}
          onCancel={() => setIsModalOpen(false)}
          onSubmit={handleCreateCustomer}
        />
      )}
    </section>
  );
}
