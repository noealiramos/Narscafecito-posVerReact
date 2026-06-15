import { useState } from 'react';
import CoffeeBeanIcon from './components/CoffeeBeanIcon';
import CustomersPage from './pages/CustomersPage';
import LoginPage from './pages/LoginPage';
import ProductsPage from './pages/ProductsPage';
import SalesPage from './pages/SalesPage';
import './styles.css';

function getStoredUser() {
  const storedUser = localStorage.getItem('auth_user');

  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser);
  } catch {
    localStorage.removeItem('auth_user');
    return null;
  }
}

export default function App() {
  const [currentPage, setCurrentPage] = useState('sales');
  const [user, setUser] = useState(getStoredUser);
  const [salesResetKey, setSalesResetKey] = useState(0);

  function handleLogout() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    setUser(null);
    setSalesResetKey((key) => key + 1);
    setCurrentPage('login');
  }

  function handleLogin(loggedUser) {
    setUser(loggedUser);
    setSalesResetKey((key) => key + 1);
    setCurrentPage('sales');
  }

  return (
    <main className="app-shell">
      <header className="top-bar">
        <div>
          <h1 className="brand-title">
            <CoffeeBeanIcon />
            Cafecito POS React
          </h1>
        </div>

        <nav className="nav-actions" aria-label="Navegacion principal">
          <button
            type="button"
            className={currentPage === 'sales' ? 'active' : ''}
            onClick={() => setCurrentPage('sales')}
          >
            Venta
          </button>
          <button
            type="button"
            className={currentPage === 'products' ? 'active' : ''}
            onClick={() => setCurrentPage('products')}
          >
            Productos
          </button>
          <button
            type="button"
            className={currentPage === 'customers' ? 'active' : ''}
            onClick={() => setCurrentPage('customers')}
          >
            Clientes
          </button>
          {!user && (
            <button
              type="button"
              className={currentPage === 'login' ? 'active' : ''}
              onClick={() => setCurrentPage('login')}
            >
              Login
            </button>
          )}
          {user && (
            <button type="button" onClick={handleLogout}>
              Cerrar sesion
            </button>
          )}
        </nav>
      </header>

      {user && (
        <p className="session-banner">
          Sesion activa: {user.name || user.email} ({user.role || 'sin rol'})
        </p>
      )}

      {currentPage === 'login' ? (
        <LoginPage onLogin={handleLogin} />
      ) : currentPage === 'sales' ? (
        <SalesPage key={salesResetKey} user={user} />
      ) : currentPage === 'customers' ? (
        <CustomersPage user={user} />
      ) : (
        <ProductsPage user={user} />
      )}
    </main>
  );
}
