import { useState } from 'react';
import { login } from '../api/authApi';
import CoffeeBeanIcon from '../components/CoffeeBeanIcon';

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const response = await login({ email, password });

      if (response.token) {
        localStorage.setItem('auth_token', response.token);
      }

      if (response.user) {
        localStorage.setItem('auth_user', JSON.stringify(response.user));
      }

      onLogin(response.user || null);
    } catch (loginError) {
      setError(loginError.message || 'No se pudo iniciar sesion.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="page-section">
      <h2 className="heading-title">
        <CoffeeBeanIcon className="heading-bean" />
        Login
      </h2>
      <form className="form-panel" onSubmit={handleSubmit}>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>

        {error && <p className="error-message">{error}</p>}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
    </section>
  );
}
