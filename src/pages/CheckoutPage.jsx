import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { DELIVERY_FEE_CENTS } from '../../shared/settings.js';
import { placeOrder } from '../api.js';
import TopBar from '../components/TopBar.jsx';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../utils/format.js';
import { loadCustomer, saveCustomer, saveOrderId } from '../utils/storage.js';

function validate(form) {
  const errors = {};
  if (form.customer_name.trim().length < 2) {
    errors.customer_name = 'Please enter your name.';
  }
  const digits = form.phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 11) {
    errors.phone = 'Please enter a 10 digit phone number.';
  }
  if (form.order_type === 'delivery' && form.address.trim().length < 5) {
    errors.address = 'Please enter your delivery address.';
  }
  return errors;
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal, clearCart } = useCart();
  const [form, setForm] = useState(() => ({ ...loadCustomer(), order_type: 'pickup', note: '' }));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0 && !submitting) {
    return <Navigate to="/cart" replace />;
  }

  const deliveryFee = form.order_type === 'delivery' ? DELIVERY_FEE_CENTS : 0;

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const formErrors = validate(form);
    setErrors(formErrors);
    setServerError('');
    if (Object.keys(formErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeOrder({
        ...form,
        items: items.map(({ product, quantity }) => ({ product_id: product.id, quantity })),
      });
      saveCustomer({ customer_name: form.customer_name, phone: form.phone, address: form.address });
      saveOrderId(order.id);
      navigate(`/orders/${order.id}?placed=1`, { replace: true });
      clearCart();
    } catch (err) {
      setServerError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="page">
      <TopBar title="Checkout" backTo="/cart" />

      <form className="checkout-form" onSubmit={handleSubmit} noValidate>
        <section className="form-section">
          <h2>How do you want your order?</h2>
          <div className="toggle-group" role="radiogroup" aria-label="Order type">
            {[
              { value: 'pickup', label: '🛍️ Pickup', hint: 'Free' },
              { value: 'delivery', label: '🚚 Delivery', hint: formatPrice(DELIVERY_FEE_CENTS) },
            ].map((option) => (
              <label
                key={option.value}
                className={form.order_type === option.value ? 'toggle-option selected' : 'toggle-option'}
              >
                <input
                  type="radio"
                  name="order_type"
                  value={option.value}
                  checked={form.order_type === option.value}
                  onChange={updateField}
                />
                <span>{option.label}</span>
                <span className="muted small">{option.hint}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="form-section">
          <h2>Your details</h2>
          <label className="field">
            <span>Full name</span>
            <input
              name="customer_name"
              value={form.customer_name}
              onChange={updateField}
              autoComplete="name"
              placeholder="e.g. Sara Singh"
            />
            {errors.customer_name && <span className="field-error">{errors.customer_name}</span>}
          </label>
          <label className="field">
            <span>Phone number</span>
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={updateField}
              autoComplete="tel"
              placeholder="514 555 0123"
            />
            {errors.phone && <span className="field-error">{errors.phone}</span>}
          </label>
          {form.order_type === 'delivery' && (
            <label className="field">
              <span>Delivery address</span>
              <input
                name="address"
                value={form.address}
                onChange={updateField}
                autoComplete="street-address"
                placeholder="Street, apartment, city"
              />
              {errors.address && <span className="field-error">{errors.address}</span>}
            </label>
          )}
          <label className="field">
            <span>
              Note for the store <span className="muted">(optional)</span>
            </span>
            <textarea
              name="note"
              value={form.note}
              onChange={updateField}
              rows="2"
              maxLength="300"
              placeholder="e.g. Green bananas please"
            />
          </label>
        </section>

        <section className="summary-card">
          <h2>Order summary</h2>
          {items.map(({ product, quantity }) => (
            <div key={product.id} className="summary-row small">
              <span>
                {quantity} × {product.name}
              </span>
              <span>{formatPrice(product.price_cents * quantity)}</span>
            </div>
          ))}
          <hr />
          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>{form.order_type === 'delivery' ? 'Delivery fee' : 'Pickup'}</span>
            <span>{deliveryFee ? formatPrice(deliveryFee) : 'Free'}</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total</span>
            <strong>{formatPrice(subtotal + deliveryFee)}</strong>
          </div>
          <p className="muted small">You pay at the store or when your order arrives.</p>
        </section>

        {serverError && <p className="alert alert-error">{serverError}</p>}

        <button type="submit" className="button button-wide button-large" disabled={submitting}>
          {submitting ? 'Placing order…' : `Place order · ${formatPrice(subtotal + deliveryFee)}`}
        </button>
      </form>
    </div>
  );
}
