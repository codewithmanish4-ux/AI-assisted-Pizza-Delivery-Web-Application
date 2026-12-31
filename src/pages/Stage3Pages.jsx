import { useState } from 'react'
import './Stage3Pages.css'

function DemoNotice({ children }) {
  return (
    <p className="stage3-demo-note" role="note">
      <span aria-hidden="true">●</span>
      {children}
    </p>
  )
}

function getCustomizationDetails(customization = {}) {
  const size = typeof customization.size === 'object'
    ? customization.size.name || customization.size.label
    : customization.size
  const crust = typeof customization.crust === 'object'
    ? customization.crust.name || customization.crust.label
    : customization.crust
  const toppings = Array.isArray(customization.toppings)
    ? customization.toppings.map((topping) =>
        typeof topping === 'object' ? topping.name || topping.label : topping
      ).filter(Boolean)
    : []

  return [
    size && `Size: ${size}`,
    crust && `Crust: ${crust}`,
    toppings.length > 0 && `Toppings: ${toppings.join(', ')}`,
  ].filter(Boolean)
}

export function LoginPage({ onLogin, onRegister }) {
  const [mode, setMode] = useState('login')
  const [showPassword, setShowPassword] = useState(false)
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setSubmitted(false)
  }

  function submit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (mode === 'register' && values.name.trim().length < 2) {
      nextErrors.name = 'Enter your name.'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }
    if (values.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.'
    }
    setErrors(nextErrors)
    setSubmitted(Object.keys(nextErrors).length === 0)
    if (Object.keys(nextErrors).length === 0) {
      const action = mode === 'register' ? onRegister : onLogin
      if (typeof action === 'function') action(values)
    }
  }

  return (
    <main className="stage3-page stage3-auth-page">
      <section className="stage3-auth-card" aria-labelledby="stage3-auth-title">
        <div className="stage3-brand" aria-label="Crusto">CRUSTO<span>.</span></div>
        <p className="stage3-eyebrow">WELCOME TO CRUSTO</p>
        <h1 id="stage3-auth-title">
          {mode === 'login' ? 'Good to see you.' : 'Create your account.'}
        </h1>

        <div className="stage3-mode-tabs" aria-label="Account mode">
          <button type="button" className={mode === 'login' ? 'active' : ''} aria-pressed={mode === 'login'} onClick={() => { setMode('login'); setErrors({}); setSubmitted(false) }}>
            Login
          </button>
          <button type="button" className={mode === 'register' ? 'active' : ''} aria-pressed={mode === 'register'} onClick={() => { setMode('register'); setErrors({}); setSubmitted(false) }}>
            Register
          </button>
        </div>

        <form className="stage3-form" onSubmit={submit} noValidate>
          {mode === 'register' && (
            <label className="stage3-field">
              <span>Name</span>
              <input name="name" value={values.name} onChange={updateField} autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'stage3-name-error' : undefined} />
              {errors.name && <small id="stage3-name-error" className="stage3-field-error">{errors.name}</small>}
            </label>
          )}
          <label className="stage3-field">
            <span>Email</span>
            <input name="email" type="email" value={values.email} onChange={updateField} autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'stage3-email-error' : undefined} />
            {errors.email && <small id="stage3-email-error" className="stage3-field-error">{errors.email}</small>}
          </label>
          <label className="stage3-field">
            <span>Password</span>
            <span className="stage3-password-wrap">
              <input name="password" type={showPassword ? 'text' : 'password'} value={values.password} onChange={updateField} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'stage3-password-error' : undefined} />
              <button type="button" className="stage3-password-toggle" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </span>
            {errors.password && <small id="stage3-password-error" className="stage3-field-error">{errors.password}</small>}
          </label>

          <button className="stage3-primary-button" type="submit">
            {mode === 'login' ? 'Continue to Crusto' : 'Create demo account'}
            <span aria-hidden="true">→</span>
          </button>
          {submitted && <p className="stage3-success" role="status">Demo form accepted. No account was created or authenticated.</p>}
        </form>
        <DemoNotice>This is a frontend demo. No authentication or account data is sent anywhere.</DemoNotice>
      </section>
    </main>
  )
}

/**
 * Saved address object shape used by AddressPage:
 * { id, label: 'Home' | 'Work' | 'Other', name, phone, line1, line2, city, postalCode }
 * App-shell-owned state may also provide only `addresses` and handle the callbacks below.
 */
const EMPTY_ADDRESS = {
  label: 'Home',
  name: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  postalCode: '',
}

export function AddressPage({ addresses = [], selectedAddressId, onSave, onDelete, onSelect }) {
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_ADDRESS)
  const [errors, setErrors] = useState({})
  const [isFormOpen, setIsFormOpen] = useState(false)

  function openCreate() {
    setEditingId(null)
    setForm(EMPTY_ADDRESS)
    setErrors({})
    setIsFormOpen(true)
  }

  function closeForm() {
    setErrors({})
    setIsFormOpen(false)
  }

  function openEdit(address) {
    setEditingId(address.id)
    setForm({
      label: address.label || 'Home',
      name: address.name || '',
      phone: address.phone || '',
      line1: address.line1 || address.address || '',
      line2: address.line2 || '',
      city: address.city || '',
      postalCode: address.postalCode || address.postcode || '',
    })
    setErrors({})
    setIsFormOpen(true)
  }

  function update(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  function saveAddress(event) {
    event.preventDefault()
    const required = ['name', 'phone', 'line1', 'city', 'postalCode']
    const nextErrors = {}
    required.forEach((field) => {
      if (!String(form[field]).trim()) nextErrors[field] = 'This field is required.'
    })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const saved = { ...form, id: editingId || '' }
    if (typeof onSave === 'function') onSave(saved)
    closeForm()
  }

  function deleteAddress(id) {
    if (typeof onDelete === 'function') onDelete(id)
  }

  return (
    <main className="stage3-page">
      <div className="stage3-page-heading">
        <div>
          <p className="stage3-eyebrow">DELIVERY DETAILS</p>
          <h1>Saved addresses.</h1>
        </div>
        <button type="button" className="stage3-secondary-button" onClick={openCreate}>+ Add address</button>
      </div>

      <section className="stage3-address-layout" aria-label="Address management">
        <div className="stage3-address-list">
          {addresses.length === 0 && (
            <div className="stage3-empty-state">
              <span aria-hidden="true">⌖</span>
              <h2>No addresses yet</h2>
              <p>Add a delivery address to continue.</p>
              <button type="button" className="stage3-primary-button" onClick={openCreate}>Add your first address</button>
            </div>
          )}
          {addresses.map((address) => {
            const id = address.id
            const label = address.label || 'Other'
            return (
              <article className={`stage3-address-card ${selectedAddressId === id ? 'selected' : ''}`} key={id}>
                <label className="stage3-address-select">
                  <input type="radio" name="delivery-address" checked={selectedAddressId === id} onChange={() => typeof onSelect === 'function' && onSelect(id)} />
                  <span className="stage3-address-label">{label}</span>
                </label>
                <h2>{address.name || 'Delivery address'}</h2>
                <p>{address.line1 || address.address}</p>
                {address.line2 && <p>{address.line2}</p>}
                <p>{[address.city, address.postalCode || address.postcode].filter(Boolean).join(' · ')}</p>
                {address.phone && <p>Phone: {address.phone}</p>}
                <div className="stage3-address-actions">
                  <button type="button" onClick={() => openEdit(address)}>Edit</button>
                  <button type="button" onClick={() => deleteAddress(id)}>Delete</button>
                </div>
              </article>
            )
          })}
        </div>

        {isFormOpen && (
          <form className="stage3-address-form" onSubmit={saveAddress} noValidate aria-labelledby="stage3-address-form-title">
            <div className="stage3-form-heading">
              <h2 id="stage3-address-form-title">{editingId ? 'Edit address' : 'New address'}</h2>
              <button type="button" aria-label="Close address form" onClick={closeForm}>×</button>
            </div>
            <fieldset className="stage3-label-picker">
              <legend>Address label</legend>
              {['Home', 'Work', 'Other'].map((label) => (
                <label key={label}>
                  <input type="radio" name="label" value={label} checked={form.label === label} onChange={update} />
                  <span>{label}</span>
                </label>
              ))}
            </fieldset>
            {[
              ['name', 'Recipient name', 'name'],
              ['phone', 'Phone number', 'tel'],
              ['line1', 'Street address', 'street-address'],
              ['line2', 'Apartment / landmark (optional)', 'address-line2'],
              ['city', 'City', 'address-level2'],
              ['postalCode', 'Postal code', 'postal-code'],
            ].map(([field, label, autoComplete]) => (
              <label className="stage3-field" key={field}>
                <span>{label}</span>
                <input
                  name={field}
                  value={form[field]}
                  onChange={update}
                  autoComplete={autoComplete}
                  required={!label.includes('optional')}
                  aria-invalid={Boolean(errors[field])}
                  aria-describedby={errors[field] ? `stage3-address-${field}-error` : undefined}
                />
                {errors[field] && <small id={`stage3-address-${field}-error`} className="stage3-field-error">{errors[field]}</small>}
              </label>
            ))}
            <div className="stage3-form-actions">
              <button type="button" className="stage3-secondary-button" onClick={closeForm}>Cancel</button>
              <button type="submit" className="stage3-primary-button">{editingId ? 'Save changes' : 'Save address'} <span aria-hidden="true">→</span></button>
            </div>
          </form>
        )}
      </section>
    </main>
  )
}

export function CheckoutPage({
  cartItems = [],
  addresses = [],
  selectedAddressId,
  onSelectAddress,
  onContinueShopping,
  onPlaceOrder,
}) {
  const [payment, setPayment] = useState('UPI')
  const subtotal = cartItems.reduce((sum, item) => {
    const pizza = item.pizza || {}
    const unitPrice = Number(item.unitPrice ?? pizza.price ?? item.price ?? 0)
    return sum + unitPrice * Number(item.quantity ?? 1)
  }, 0)
  const delivery = 40
  const total = subtotal + delivery

  function placeOrder(event) {
    event.preventDefault()
    if (typeof onPlaceOrder === 'function') {
      onPlaceOrder(payment)
    }
  }

  return (
    <main className="stage3-page">
      <div className="stage3-page-heading">
        <div>
          <p className="stage3-eyebrow">FINAL STEP</p>
          <h1>Checkout.</h1>
        </div>
        <button type="button" className="stage3-text-button" onClick={onContinueShopping}>← Continue shopping</button>
      </div>

      <div className="stage3-checkout-layout">
        <div>
          <section className="stage3-panel" aria-labelledby="stage3-cart-title">
            <h2 id="stage3-cart-title">Your order <span>{cartItems.reduce((count, item) => count + Number(item.quantity ?? 1), 0)} items</span></h2>
            {cartItems.length === 0 ? (
              <p className="stage3-empty-copy">Your cart is empty.</p>
            ) : (
              <div className="stage3-line-items">
                {cartItems.map((item, index) => {
                  const pizza = item.pizza || {}
                  const quantity = Number(item.quantity ?? 1)
                  const unitPrice = Number(item.unitPrice ?? pizza.price ?? 0)
                  const customization = item.customization || {}
                  const customizationParts = getCustomizationDetails(customization)

                  return (
                    <article className="stage3-line-item" key={item.key ?? pizza.id ?? index}>
                      {pizza.image ? <img src={pizza.image} alt="" /> : <span className="stage3-item-placeholder" aria-hidden="true">C</span>}
                      <div>
                        <h3>{pizza.name || item.name}</h3>
                        {pizza.description && <p>{pizza.description}</p>}
                        {customizationParts.length > 0 && (
                          <p className="stage3-customization">{customizationParts.join(' · ')}</p>
                        )}
                        <span>Qty {quantity} · ₹{unitPrice} each</span>
                      </div>
                      <strong>₹{unitPrice * quantity}</strong>
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          <section className="stage3-panel" aria-labelledby="stage3-address-title">
            <h2 id="stage3-address-title">Delivery address</h2>
            {addresses.length === 0 ? (
              <p className="stage3-empty-copy">No saved address available.</p>
            ) : (
              <div className="stage3-address-options">
                {addresses.map((address) => (
                  <label className="stage3-address-option" key={address.id}>
                    <input type="radio" name="checkout-address" checked={selectedAddressId === address.id} onChange={() => typeof onSelectAddress === 'function' && onSelectAddress(address.id)} />
                    <span>
                      <strong>{address.label || 'Address'} · {address.name}</strong>
                      <small>{address.line1 || address.address}{address.city ? `, ${address.city}` : ''}{address.postalCode ? ` ${address.postalCode}` : ''}</small>
                    </span>
                  </label>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="stage3-order-summary" aria-labelledby="stage3-summary-title">
          <h2 id="stage3-summary-title">Payment</h2>
          <fieldset className="stage3-payment-options">
            <legend className="stage3-visually-hidden">Choose payment method</legend>
            {[
              ['UPI', 'UPI payment'],
              ['card', 'Credit / debit card'],
              ['COD', 'Cash on delivery'],
            ].map(([value, label]) => (
              <label key={value}>
                <input type="radio" name="payment-method" value={value} checked={payment === value} onChange={() => setPayment(value)} />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
          {payment === 'card' && <p className="stage3-payment-demo">Demo only — no card details or payment gateway is used.</p>}
          <dl className="stage3-totals">
            <div><dt>Subtotal</dt><dd>₹{subtotal}</dd></div>
            <div><dt>Delivery</dt><dd>₹{delivery}</dd></div>
            <div className="stage3-total"><dt>Total</dt><dd>₹{total}</dd></div>
          </dl>
          <form onSubmit={placeOrder}>
            <button type="submit" className="stage3-primary-button stage3-place-order" disabled={!cartItems.length}>Place demo order <span aria-hidden="true">→</span></button>
          </form>
          <DemoNotice>Checkout is simulated. No payment will be processed.</DemoNotice>
        </aside>
      </div>
    </main>
  )
}

export function OrderConfirmationPage({ order = {}, onContinueShopping }) {
  const items = order.items || []
  const id = order.id || 'CRUSTO-DEMO'
  const payment = order.paymentMethod || 'Cash on delivery'
  const address = order.address
  const total = order.total ?? 0

  return (
    <main className="stage3-page stage3-confirmation-page">
      <section className="stage3-confirmation-card" aria-labelledby="stage3-confirmation-title">
        <div className="stage3-confirmation-icon" aria-hidden="true">✓</div>
        <p className="stage3-eyebrow">ORDER CONFIRMED</p>
        <h1 id="stage3-confirmation-title">That’s a good choice.</h1>
        <p className="stage3-confirmation-copy">Your demo pizza order has been created.</p>
        <div className="stage3-order-number">
          <span>Demo order</span>
          <strong>#{id}</strong>
        </div>

        <div className="stage3-confirmation-details">
          {items.length > 0 && (
            <section aria-label="Ordered items">
              <h2>Items</h2>
              {items.map((item, index) => {
                const pizza = item.pizza || {}
                const quantity = Number(item.quantity ?? 1)
                const unitPrice = Number(item.unitPrice ?? pizza.price ?? item.price ?? 0)
                const customization = item.customization || {}
                const detail = getCustomizationDetails(customization).join(' · ')
                return (
                  <div className="stage3-confirmation-item" key={item.key ?? pizza.id ?? index}>
                    <span>
                      {quantity}× {pizza.name || item.name}
                      {detail && <small>{detail}</small>}
                    </span>
                    <strong>₹{unitPrice * quantity}</strong>
                  </div>
                )
              })}
            </section>
          )}
          <section aria-label="Order summary">
            <h2>Summary</h2>
            <dl className="stage3-confirmation-summary">
              <div><dt>Payment</dt><dd>{payment}</dd></div>
              {address && <div><dt>Delivering to</dt><dd>{address.name ? `${address.name}, ` : ''}{address.line1 || address.address}{address.city ? `, ${address.city}` : ''}</dd></div>}
              <div className="stage3-confirmation-total"><dt>Total</dt><dd>₹{total}</dd></div>
            </dl>
          </section>
        </div>

        <button type="button" className="stage3-primary-button" onClick={onContinueShopping}>Continue shopping <span aria-hidden="true">→</span></button>
        <DemoNotice>Simulated data only. No real order, payment or delivery was created.</DemoNotice>
      </section>
    </main>
  )
}
