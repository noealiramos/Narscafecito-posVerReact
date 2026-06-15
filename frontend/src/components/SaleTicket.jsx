import { getSaleId } from '../adapters/salesAdapter';
import CoffeeBeanIcon from './CoffeeBeanIcon';

function formatPaymentMethod(paymentMethod) {
  const labels = {
    cash: 'Efectivo',
    card: 'Tarjeta',
    transfer: 'Transferencia',
  };

  return labels[paymentMethod] || paymentMethod || '-';
}

export default function SaleTicket({ sale, customer, onNewSale }) {
  if (!sale) {
    return null;
  }

  const items = Array.isArray(sale.items) ? sale.items : [];

  return (
    <section className="ticket-screen" aria-live="polite">
      <div className="receipt">
        <header className="receipt-header">
          <h2>
            <CoffeeBeanIcon className="receipt-bean" />
            Cafecito POS
          </h2>
          <p>Ticket de venta</p>
          <strong>Venta registrada correctamente</strong>
        </header>

        <dl className="ticket-details">
          <div>
            <dt>Venta</dt>
            <dd>{getSaleId(sale)}</dd>
          </div>
          <div>
            <dt>Cliente</dt>
            <dd>{customer?.name || 'Venta sin cliente'}</dd>
          </div>
          {customer && (
            <div>
              <dt>Contacto</dt>
              <dd>{customer.phone_or_email || '-'}</dd>
            </div>
          )}
          <div>
            <dt>Metodo de pago</dt>
            <dd>{formatPaymentMethod(sale.payment_method || sale.ticket?.payment_method)}</dd>
          </div>
        </dl>

        <div className="ticket-items">
          {items.map((item) => (
            <article key={`${item.product_id}-${item.quantity}-${item.line_total}`} className="ticket-item">
              <span className="ticket-product-name">{item.product_name || item.name}</span>
              <div className="ticket-item-row">
                <span>
                  {item.quantity || item.qty} x ${Number(item.unit_price || item.unit_price_snapshot || 0).toFixed(2)}
                </span>
                <strong>${Number(item.line_total || 0).toFixed(2)}</strong>
              </div>
            </article>
          ))}
        </div>

        <dl className="receipt-totals">
          <div>
            <dt>Subtotal</dt>
            <dd>${Number(sale.subtotal || 0).toFixed(2)}</dd>
          </div>
          <div>
            <dt>Descuento {Number(sale.discount_percent || 0)}%</dt>
            <dd>-${Number(sale.discount_amount || 0).toFixed(2)}</dd>
          </div>
          <div className="receipt-total">
            <dt>Total</dt>
            <dd>${Number(sale.total || 0).toFixed(2)}</dd>
          </div>
        </dl>

        <div className="receipt-actions">
          <button type="button" onClick={onNewSale}>
            Nueva venta
          </button>
          <button type="button" className="secondary-button" onClick={() => window.print()}>
            Imprimir
          </button>
        </div>
      </div>
    </section>
  );
}
