import { useEffect, useMemo, useState } from 'react';
import { createCustomer, getCustomers } from '../api/customersApi';
import { getProducts } from '../api/productsApi';
import { createSale } from '../api/salesApi';
import { buildCustomerPayload, getCustomersList, getExpectedDiscount } from '../adapters/customersAdapter';
import { buildSalePayload } from '../adapters/salesAdapter';
import ConfirmChargeModal from '../components/ConfirmChargeModal';
import CartPanel from '../components/CartPanel';
import CoffeeBeanIcon from '../components/CoffeeBeanIcon';
import CustomerSearch from '../components/CustomerSearch';
import ProductCard from '../components/ProductCard';
import ProductSearch from '../components/ProductSearch';
import QuickCustomerModal from '../components/QuickCustomerModal';
import SaleTicket from '../components/SaleTicket';

function getErrorMessage(error) {
  const details = Array.isArray(error?.payload?.details)
    ? error.payload.details.map((detail) => detail.message || JSON.stringify(detail)).join(' ')
    : '';

  if (error?.status === 401) {
    return 'No hay sesion valida. Inicia sesion nuevamente.';
  }

  if (error?.status === 403) {
    return 'Tu rol no tiene permiso para registrar ventas.';
  }

  if (error?.payload?.error === 'Insufficient stock') {
    return details || 'Stock insuficiente. Ajusta las cantidades e intenta de nuevo.';
  }

  return details || error?.message || 'No se pudo registrar la venta.';
}

export default function SalesPage({ user }) {
  const isAuthenticated = Boolean(user);
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [cartItems, setCartItems] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [ticketCustomer, setTicketCustomer] = useState(null);
  const [customerQuery, setCustomerQuery] = useState('');
  const [customerResults, setCustomerResults] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [ticket, setTicket] = useState(null);
  const [currentView, setCurrentView] = useState('sale');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isCustomerSearchOpen, setIsCustomerSearchOpen] = useState(false);
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);
  const [isQuickCustomerOpen, setIsQuickCustomerOpen] = useState(false);
  const [quickCustomerName, setQuickCustomerName] = useState('');
  const [quickCustomerPhoneOrEmail, setQuickCustomerPhoneOrEmail] = useState('');
  const [isCreatingCustomer, setIsCreatingCustomer] = useState(false);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isSubmittingSale, setIsSubmittingSale] = useState(false);
  const [productsError, setProductsError] = useState('');
  const [customersError, setCustomersError] = useState('');
  const [quickCustomerError, setQuickCustomerError] = useState('');
  const [saleError, setSaleError] = useState('');
  const [uiMessage, setUiMessage] = useState('');

  async function loadProducts() {
    setIsLoadingProducts(true);
    setProductsError('');

    try {
      const response = await getProducts();
      setProducts(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      setProductsError(error.message || 'No se pudieron cargar productos.');
    } finally {
      setIsLoadingProducts(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    let isMounted = true;
    const query = customerQuery.trim();

    if (!isCustomerSearchOpen || query.length === 0) {
      setCustomerResults([]);
      setCustomersError('');
      return;
    }

    if (!isAuthenticated) {
      setCustomerResults([]);
      setCustomersError('');
      return;
    }

    async function loadCustomers() {
      setIsLoadingCustomers(true);
      setCustomersError('');

      try {
        const response = await getCustomers({ q: query });

        if (isMounted) {
          setCustomerResults(getCustomersList(response));
        }
      } catch (error) {
        if (isMounted) {
          setCustomersError(getErrorMessage(error));
        }
      } finally {
        if (isMounted) {
          setIsLoadingCustomers(false);
        }
      }
    }

    const timeoutId = setTimeout(loadCustomers, 250);

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
    };
  }, [customerQuery, isCustomerSearchOpen, isAuthenticated]);

  const cartQuantityByProductId = useMemo(() => {
    return cartItems.reduce((quantities, item) => {
      quantities[item.product.id] = item.quantity;
      return quantities;
    }, {});
  }, [cartItems]);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    if (!normalizedSearch) {
      return products;
    }

    return products.filter((product) => product.name.toLowerCase().includes(normalizedSearch));
  }, [products, searchTerm]);

  const subtotal = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
  }, [cartItems]);

  const discountPercent = selectedCustomer ? getExpectedDiscount(selectedCustomer.purchases_count) : 0;
  const discountAmount = Number(((subtotal * discountPercent) / 100).toFixed(2));
  const saleTotal = Number((subtotal - discountAmount).toFixed(2));

  function addProduct(product) {
    if (!isAuthenticated) {
      setUiMessage('Para agregar productos a la venta, primero inicia sesion.');
      return;
    }

    setUiMessage('');
    setSaleError('');
    setTicket(null);

    setCartItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.product.id === product.id);

      if (!existingItem) {
        return [...currentItems, { product, quantity: 1 }];
      }

      if (existingItem.quantity >= Number(product.stock)) {
        return currentItems;
      }

      return currentItems.map((item) =>
        item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      );
    });
  }

  function increaseQuantity(productId) {
    if (!isAuthenticated) {
      setUiMessage('Para modificar la venta, primero inicia sesion.');
      return;
    }

    setUiMessage('');
    setSaleError('');
    setCartItems((currentItems) =>
      currentItems.map((item) => {
        if (item.product.id !== productId || item.quantity >= Number(item.product.stock)) {
          return item;
        }

        return { ...item, quantity: item.quantity + 1 };
      })
    );
  }

  function decreaseQuantity(productId) {
    if (!isAuthenticated) {
      setUiMessage('Para modificar la venta, primero inicia sesion.');
      return;
    }

    setUiMessage('');
    setSaleError('');
    setCartItems((currentItems) =>
      currentItems.map((item) => {
        if (item.product.id !== productId) {
          return item;
        }

        return { ...item, quantity: Math.max(1, item.quantity - 1) };
      })
    );
  }

  function removeProduct(productId) {
    if (!isAuthenticated) {
      setUiMessage('Para modificar la venta, primero inicia sesion.');
      return;
    }

    setUiMessage('');
    setSaleError('');
    setCartItems((currentItems) => currentItems.filter((item) => item.product.id !== productId));
  }

  function startNewSale() {
    setCartItems([]);
    setTicket(null);
    setTicketCustomer(null);
    setSelectedCustomer(null);
    setCustomerQuery('');
    setCustomerResults([]);
    setIsCustomerSearchOpen(false);
    setSaleError('');
    setPaymentMethod('cash');
    setCurrentView('sale');
  }

  function selectCustomer(customer) {
    setUiMessage('');
    setSelectedCustomer(customer);
    setCustomerQuery('');
    setCustomerResults([]);
    setIsCustomerSearchOpen(false);
    setSaleError('');
  }

  function removeCustomer() {
    if (!isAuthenticated) {
      setUiMessage('Para modificar clientes de la venta, primero inicia sesion.');
      return;
    }

    setUiMessage('');
    setSelectedCustomer(null);
    setSaleError('');
  }

  function validateQuickCustomer() {
    const name = quickCustomerName.trim();
    const phoneOrEmail = quickCustomerPhoneOrEmail.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(phoneOrEmail);
    const isPhone = /^\+\d+$/.test(phoneOrEmail);

    if (!name) {
      return 'El nombre es obligatorio.';
    }

    if (name.length < 2) {
      return 'El nombre debe tener al menos 2 caracteres.';
    }

    if (!phoneOrEmail) {
      return 'El email o telefono es obligatorio.';
    }

    if (!isEmail && !isPhone) {
      return 'El contacto debe ser un email valido o telefono que inicie con +.';
    }

    return '';
  }

  async function submitQuickCustomer(event) {
    event.preventDefault();

    if (!isAuthenticated) {
      setQuickCustomerError('Para registrar clientes, primero inicia sesion.');
      return;
    }

    const validationError = validateQuickCustomer();

    if (validationError) {
      setQuickCustomerError(validationError);
      return;
    }

    setIsCreatingCustomer(true);
    setQuickCustomerError('');

    try {
      const customer = await createCustomer(
        buildCustomerPayload({
          name: quickCustomerName,
          phoneOrEmail: quickCustomerPhoneOrEmail,
        })
      );

      setSelectedCustomer(customer);
      setQuickCustomerName('');
      setQuickCustomerPhoneOrEmail('');
      setIsQuickCustomerOpen(false);
      setIsCustomerSearchOpen(false);
      setCustomerQuery('');
      setCustomerResults([]);
    } catch (error) {
      setQuickCustomerError(getErrorMessage(error));
    } finally {
      setIsCreatingCustomer(false);
    }
  }

  function requestSubmitSale() {
    if (!isAuthenticated) {
      setSaleError('Para cobrar una venta, primero inicia sesion.');
      return;
    }

    if (cartItems.length === 0) {
      setSaleError('Agrega al menos un producto antes de cobrar.');
      return;
    }

    setSaleError('');
    setUiMessage('');
    setIsConfirmOpen(true);
  }

  async function submitSale() {
    setIsSubmittingSale(true);
    setSaleError('');

    try {
      const customerForTicket = selectedCustomer;
      const payload = buildSalePayload({ cartItems, paymentMethod, selectedCustomer });
      const sale = await createSale(payload);
      setTicket(sale);
      setTicketCustomer(customerForTicket);
      setCartItems([]);
      await loadProducts();
      setIsConfirmOpen(false);
      setCurrentView('ticket');
    } catch (error) {
      setSaleError(getErrorMessage(error));
      setIsConfirmOpen(false);
    } finally {
      setIsSubmittingSale(false);
    }
  }

  if (currentView === 'ticket') {
    return <SaleTicket sale={ticket} customer={ticketCustomer} onNewSale={startNewSale} />;
  }

  return (
    <section className="sales-page">
      <div className="sales-main">
        <div className="section-heading">
          <div>
            <h2 className="heading-title">
              <CoffeeBeanIcon className="heading-bean" />
              Venta
            </h2>
            <p>Busca productos, agregalos al carrito y cobra la venta.</p>
          </div>
        </div>

        <ProductSearch value={searchTerm} onChange={setSearchTerm} />

        {!isAuthenticated && (
          <p className="session-required-message">
            Inicia sesion para agregar productos, buscar clientes o cobrar ventas.
          </p>
        )}

        {uiMessage && <p className="session-required-message">{uiMessage}</p>}

        {isLoadingProducts && <p>Cargando productos...</p>}
        {productsError && <p className="error-message">{productsError}</p>}

        {!isLoadingProducts && !productsError && (
          <>
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  cartQuantity={cartQuantityByProductId[product.id] || 0}
                  isAuthenticated={isAuthenticated}
                  onAdd={addProduct}
                />
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <p className="empty-state">No se encontraron productos con esa busqueda.</p>
            )}
          </>
        )}
      </div>

      <div className="sale-side-panel">
        <CustomerSearch
          selectedCustomer={selectedCustomer}
          isAuthenticated={isAuthenticated}
          isSearchOpen={isCustomerSearchOpen}
          query={customerQuery}
          customers={customerResults}
          isLoading={isLoadingCustomers}
          error={customersError}
          onOpenSearch={() => {
            if (!isAuthenticated) {
              setUiMessage('Para buscar clientes, primero inicia sesion.');
              return;
            }

            setUiMessage('');
            setIsCustomerSearchOpen(true);
          }}
          onCloseSearch={() => setIsCustomerSearchOpen(false)}
          onQueryChange={setCustomerQuery}
          onSelectCustomer={selectCustomer}
          onRemoveCustomer={removeCustomer}
          onOpenNewCustomer={() => {
            if (!isAuthenticated) {
              setUiMessage('Para registrar clientes, primero inicia sesion.');
              return;
            }

            setUiMessage('');
            setQuickCustomerError('');
            setIsQuickCustomerOpen(true);
          }}
        />

        <CartPanel
          cartItems={cartItems}
          paymentMethod={paymentMethod}
          subtotal={subtotal}
          discountPercent={discountPercent}
          discountAmount={discountAmount}
          total={saleTotal}
          isSubmitting={isSubmittingSale}
          isAuthenticated={isAuthenticated}
          saleError={saleError}
          onIncrease={increaseQuantity}
          onDecrease={decreaseQuantity}
          onRemove={removeProduct}
          onPaymentMethodChange={setPaymentMethod}
          onRequestSubmitSale={requestSubmitSale}
        />
      </div>

      {isConfirmOpen && (
        <ConfirmChargeModal
          subtotal={subtotal}
          discountPercent={discountPercent}
          discountAmount={discountAmount}
          total={saleTotal}
          isSubmitting={isSubmittingSale}
          onCancel={() => setIsConfirmOpen(false)}
          onConfirm={submitSale}
        />
      )}

      {isQuickCustomerOpen && (
        <QuickCustomerModal
          name={quickCustomerName}
          phoneOrEmail={quickCustomerPhoneOrEmail}
          error={quickCustomerError}
          isSubmitting={isCreatingCustomer}
          onNameChange={setQuickCustomerName}
          onPhoneOrEmailChange={setQuickCustomerPhoneOrEmail}
          onCancel={() => setIsQuickCustomerOpen(false)}
          onSubmit={submitQuickCustomer}
        />
      )}
    </section>
  );
}
