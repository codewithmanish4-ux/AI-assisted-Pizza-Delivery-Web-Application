import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { categories, pizzas, sampleReviews } from '../data/pizzaData.js'
import {
  filterPizzas,
  getCartItemCount,
  getCartSubtotal,
  getPizzaUnitPrice,
  sortPizzas,
} from '../utils/ordering.js'
import '../App.css'
import './HomePage.css'

function getFocusableElements(container) {
  return Array.from(
    container?.querySelectorAll(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ) ?? [],
  )
}

function trapDialogKeyboard(event, dialog, onClose) {
  if (event.key === 'Escape') {
    event.preventDefault()
    onClose()
    return
  }

  if (event.key !== 'Tab') {
    return
  }

  const focusableElements = getFocusableElements(dialog)
  const firstElement = focusableElements[0]
  const lastElement = focusableElements[focusableElements.length - 1]

  if (!firstElement || !lastElement) {
    event.preventDefault()
    dialog?.focus()
  } else if (event.shiftKey && document.activeElement === firstElement) {
    event.preventDefault()
    lastElement.focus()
  } else if (!event.shiftKey && document.activeElement === lastElement) {
    event.preventDefault()
    firstElement.focus()
  }
}

function CartIcon() {
  return (
    <svg
      aria-hidden="true"
      className="cart-icon"
      viewBox="0 0 24 24"
      fill="none"
    >
      <path
        d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 1.9-1.4L21 8H6"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
      <circle cx="10" cy="20" r="1.4" fill="currentColor" />
      <circle cx="18" cy="20" r="1.4" fill="currentColor" />
    </svg>
  )
}

function Header({ itemCount, onCartOpen }) {
  return (
    <header className="site-header">
      <a className="brand" href="#home" aria-label="Crusto home">
        <span className="brand-mark" aria-hidden="true">
          C
        </span>
        <span>
          CRUSTO<span className="brand-dot">.</span>
        </span>
      </a>

      <nav className="main-nav" aria-label="Main navigation">
        <a className="nav-link nav-link-active" href="#home">
          Home
        </a>
        <a className="nav-link" href="#menu">
          Our Menu
        </a>
        <a className="nav-link" href="#about">
          About
        </a>
        <Link className="nav-link" to="/addresses">
          Addresses
        </Link>
        <Link className="nav-link" to="/login">
          Sign in
        </Link>
      </nav>

      <button
        className="cart-trigger"
        type="button"
        onClick={onCartOpen}
        aria-label={`Open shopping cart, ${itemCount} items`}
      >
        <CartIcon />
        <span className="cart-trigger-label">Your cart</span>
        <span className="cart-count" aria-live="polite">
          {itemCount}
        </span>
      </button>
    </header>
  )
}

function Hero() {
  return (
    <section className="hero-section" id="home" data-reveal>
      <div className="hero-copy">
        <p className="eyebrow">
          <span className="eyebrow-line" />
          HAND-STRETCHED. HEART-MADE.
        </p>
        <h1>
          GOOD PIZZA.
          <br />
          <span>GOOD MOOD.</span>
        </h1>
        <p className="hero-description">
          Big flavour, fresh ingredients and a little slice of happiness — made
          for your kind of day.
        </p>
        <a className="primary-button hero-button" href="#menu">
          Explore menu <span aria-hidden="true">↗</span>
        </a>
        <div className="hero-details">
          <div className="rating-detail">
            <span className="rating-stars" aria-label="5 out of 5 stars">
              ★★★★★
            </span>
            <span>
              <strong>4.9/5</strong> from 2k+ pizza lovers
            </span>
          </div>
          <span className="detail-divider" aria-hidden="true" />
          <div className="delivery-detail">
            <span className="delivery-icon" aria-hidden="true">
              ↗
            </span>
            <span>
              At your door
              <strong> in 30–40 min</strong>
            </span>
          </div>
        </div>
      </div>

      <div className="hero-art" aria-label="Freshly baked pizza">
        <div className="hero-orbit hero-orbit-outer" />
        <div className="hero-orbit hero-orbit-inner" />
        <img
          className="hero-pizza"
          src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=90"
          alt="A freshly baked pizza topped with herbs and cheese"
        />
        <div className="hero-sticker">
          <span>100%</span>
          <small>GOOD<br />MOOD</small>
        </div>
        <div className="hero-sparkle sparkle-one" aria-hidden="true">
          ✦
        </div>
        <div className="hero-sparkle sparkle-two" aria-hidden="true">
          ✳
        </div>
      </div>
      <span className="hero-index" aria-hidden="true">
        01 / FRESH OUT THE OVEN
      </span>
    </section>
  )
}

function PizzaCard({ pizza, onAdd, onCustomize }) {
  const [imageStatus, setImageStatus] = useState('loading')

  return (
    <article className="pizza-card" data-reveal>
      <div className="pizza-image-wrap">
        {imageStatus === 'loading' && (
          <span className="pizza-image-skeleton" aria-hidden="true" />
        )}
        {imageStatus === 'error' ? (
          <div
            className="pizza-image-fallback"
            role="img"
            aria-label={`${pizza.name} image unavailable`}
          >
            <span aria-hidden="true">🍕</span>
          </div>
        ) : (
          <img
            className="pizza-image"
            src={pizza.image}
            alt={pizza.imageAlt}
            onLoad={() => setImageStatus('loaded')}
            onError={() => setImageStatus('error')}
          />
        )}
        <span className="pizza-tag">{pizza.label}</span>
        {pizza.originalPrice && (
          <span className="pizza-savings">
            Save ₹{pizza.originalPrice - pizza.price}
          </span>
        )}
        <span className="pizza-rating">
          <span aria-hidden="true">★</span> {pizza.rating}
        </span>
      </div>
      <div className="pizza-card-content">
        <div className="pizza-title-row">
          <h3>{pizza.name}</h3>
          <span className="pizza-prices">
            {pizza.originalPrice && (
              <span className="pizza-original-price">
                ₹{pizza.originalPrice}
              </span>
            )}
            <span className="pizza-price">₹{pizza.price}</span>
          </span>
        </div>
        <p className="pizza-description">{pizza.description}</p>
        <div className="pizza-card-actions">
          <button
            className="pizza-customize-button"
            type="button"
            onClick={() => onCustomize(pizza)}
          >
            Customize
          </button>
          <button
            className="add-button"
            type="button"
            onClick={() => onAdd(pizza)}
            aria-label={`Add ${pizza.name} to cart`}
          >
            <span>Add to cart</span>
            <span className="add-button-icon" aria-hidden="true">
              +
            </span>
          </button>
        </div>
      </div>
    </article>
  )
}

function SpecialsSection({ onAdd }) {
  const specials = pizzas.filter((pizza) => pizza.originalPrice)

  return (
    <section className="specials-section section-wrap" aria-labelledby="specials-title" data-reveal>
      <div className="specials-heading">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-line" />
            A LITTLE EXTRA GOOD
          </p>
          <h2 id="specials-title">
            Today’s <span>specials.</span>
          </h2>
        </div>
        <p className="specials-demo-note">
          Demo offers for this frontend preview. Checkout and coupon rules come
          later.
        </p>
      </div>
      <div className="specials-grid">
        {specials.map((pizza) => (
          <article className="special-card" key={pizza.id}>
            <img src={pizza.image} alt="" className="special-image" />
            <div className="special-card-content">
              <span className="special-label">SAVE ₹{pizza.originalPrice - pizza.price}</span>
              <h3>{pizza.name}</h3>
              <p>{pizza.description}</p>
              <div className="special-card-bottom">
                <span className="special-price">
                  ₹{pizza.price}
                  <del>₹{pizza.originalPrice}</del>
                </span>
                <button
                  type="button"
                  className="special-add-button"
                  onClick={() => onAdd(pizza)}
                  aria-label={`Add ${pizza.name} special to cart`}
                >
                  Add <span aria-hidden="true">+</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function MenuSection({
  searchTerm,
  onSearchChange,
  activeCategory,
  onCategoryChange,
  sortOrder,
  onSortChange,
  visiblePizzas,
  onAdd,
  onCustomize,
}) {
  return (
    <section className="menu-section section-wrap" id="menu" data-reveal>
      <div className="section-heading">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-line" />
            MADE FRESH, JUST FOR YOU
          </p>
          <h2>
            Find your <span>slice.</span>
          </h2>
        </div>
        <p className="section-intro">
          Your next favourite is only a few clicks away.
        </p>
      </div>

      <div className="menu-controls">
        <div className="category-list" aria-label="Filter pizzas by category">
          {categories.map((category) => (
            <button
              className={`category-button${activeCategory === category.id ? ' category-button-active' : ''}`}
              key={category.id}
              type="button"
              onClick={() => onCategoryChange(category.id)}
              aria-pressed={activeCategory === category.id}
            >
              {category.label}
            </button>
          ))}
        </div>
        <label className="search-box">
          <svg
            aria-hidden="true"
            className="search-icon"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle
              cx="10.8"
              cy="10.8"
              r="6.8"
              stroke="currentColor"
              strokeWidth="1.7"
            />
            <path
              d="m16 16 4 4"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="1.7"
            />
          </svg>
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search pizzas"
            aria-label="Search pizzas by name"
          />
        </label>
        <label className="sort-control">
          <span>Sort by</span>
          <select
            value={sortOrder}
            onChange={(event) => onSortChange(event.target.value)}
            aria-label="Sort pizzas by price"
          >
            <option value="featured">Featured</option>
            <option value="price-ascending">Price: low to high</option>
            <option value="price-descending">Price: high to low</option>
          </select>
        </label>
      </div>

      {visiblePizzas.length > 0 ? (
        <div className="pizza-grid">
          {visiblePizzas.map((pizza) => (
            <PizzaCard
              key={pizza.id}
              pizza={pizza}
              onAdd={onAdd}
              onCustomize={onCustomize}
            />
          ))}
        </div>
      ) : (
        <div className="empty-search">
          <span aria-hidden="true">🍕</span>
          <h3>No slices found</h3>
          <p>Try a different pizza name or category.</p>
        </div>
      )}
    </section>
  )
}

function ReviewsSection() {
  return (
    <section className="reviews-section section-wrap" aria-labelledby="reviews-title" data-reveal>
      <div className="reviews-heading">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-line" />
            GOOD WORDS, GOOD FOOD
          </p>
          <h2 id="reviews-title">
            Notes from the <span>table.</span>
          </h2>
        </div>
        <p className="reviews-demo-note">
          Sample review copy for the preview — not verified customer feedback.
        </p>
      </div>
      <div className="reviews-grid">
        {sampleReviews.map((review) => (
          <article className="review-card" key={review.item}>
            <span className="review-stars" aria-label="Sample five-star rating">
              ★★★★★
            </span>
            <blockquote>“{review.quote}”</blockquote>
            <div className="review-card-footer">
              <span className="review-avatar" aria-hidden="true">
                C
              </span>
              <span>
                <strong>Sample review</strong>
                <small>About {review.item}</small>
              </span>
              <span className="review-demo-tag">DEMO</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function ProductCustomizationModal({ pizza, onClose, onAdd }) {
  const [selectedSize, setSelectedSize] = useState(pizza.sizes[0])
  const [selectedCrust, setSelectedCrust] = useState({
    id: 'classic',
    label: 'Classic crust',
  })
  const [selectedToppings, setSelectedToppings] = useState([])
  const dialogRef = useRef(null)

  const crusts = [
    { id: 'classic', label: 'Classic crust' },
    { id: 'thin', label: 'Thin crust' },
    { id: 'cheese', label: 'Cheese-stuffed crust', price: 60 },
  ]
  const extraToppings = [
    { id: 'olives', label: 'Olives', price: 35 },
    { id: 'jalapenos', label: 'Jalapeños', price: 35 },
    { id: 'mushrooms', label: 'Mushrooms', price: 40 },
    { id: 'extra-cheese', label: 'Extra cheese', price: 55 },
  ]
  const customization = {
    size: selectedSize,
    crust: selectedCrust,
    toppings: selectedToppings,
  }
  const total = getPizzaUnitPrice(pizza, customization)

  useEffect(() => {
    const previousFocus = document.activeElement
    const dialog = dialogRef.current
    const focusableElements = getFocusableElements(dialog)
    ;(focusableElements[0] ?? dialog)?.focus()

    function keepFocusInDialog(event) {
      trapDialogKeyboard(event, dialog, onClose)
    }

    document.addEventListener('keydown', keepFocusInDialog)
    return () => {
      document.removeEventListener('keydown', keepFocusInDialog)
      previousFocus?.focus?.()
    }
  }, [onClose])

  function toggleTopping(topping) {
    setSelectedToppings((current) =>
      current.some((item) => item.id === topping.id)
        ? current.filter((item) => item.id !== topping.id)
        : [...current, topping],
    )
  }

  return (
    <div className="stage3-modal-layer">
      <button
        className="stage3-modal-backdrop"
        type="button"
        aria-label="Close pizza customization"
        onClick={onClose}
      />
      <section
        className="stage3-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="customize-title"
        tabIndex="-1"
        ref={dialogRef}
      >
        <div className="stage3-modal-heading">
          <div>
            <p className="eyebrow">MAKE IT YOURS</p>
            <h2 id="customize-title">{pizza.name}</h2>
          </div>
          <button
            type="button"
            className="stage3-modal-close"
            onClick={onClose}
            aria-label="Close pizza customization"
          >
            ×
          </button>
        </div>
        <p className="stage3-modal-description">{pizza.description}</p>
        <fieldset className="customize-options">
          <legend>Choose a size</legend>
          {pizza.sizes.map((size) => (
            <label className="customize-choice" key={size.id}>
              <input
                type="radio"
                name="pizza-size"
                checked={selectedSize.id === size.id}
                onChange={() => setSelectedSize(size)}
              />
              <span>{size.label}</span>
              <strong>
                ₹{pizza.price + size.priceAdjustment}
              </strong>
            </label>
          ))}
        </fieldset>
        <fieldset className="customize-options">
          <legend>Choose a crust</legend>
          {crusts.map((crust) => (
            <label className="customize-choice" key={crust.id}>
              <input
                type="radio"
                name="pizza-crust"
                checked={selectedCrust.id === crust.id}
                onChange={() => setSelectedCrust(crust)}
              />
              <span>{crust.label}</span>
              <strong>{crust.price ? `+₹${crust.price}` : 'Included'}</strong>
            </label>
          ))}
        </fieldset>
        <fieldset className="customize-options">
          <legend>Extra toppings</legend>
          {extraToppings.map((topping) => (
            <label className="customize-choice" key={topping.id}>
              <input
                type="checkbox"
                checked={selectedToppings.some(
                  (item) => item.id === topping.id,
                )}
                onChange={() => toggleTopping(topping)}
              />
              <span>{topping.label}</span>
              <strong>+₹{topping.price}</strong>
            </label>
          ))}
        </fieldset>
        <button
          className="primary-button customize-add-button"
          type="button"
          onClick={() => onAdd(pizza, customization)}
        >
          Add to cart · ₹{total}
        </button>
      </section>
    </div>
  )
}

function CartPanel({
  isOpen,
  items,
  onClose,
  onQuantityChange,
  onRemove,
  onCheckout,
}) {
  const panelRef = useRef(null)

  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    const previousFocus = document.activeElement
    const panel = panelRef.current
    const focusableElements = getFocusableElements(panel)
    ;(focusableElements[0] ?? panel)?.focus()

    function keepFocusInDialog(event) {
      trapDialogKeyboard(event, panel, onClose)
    }

    document.addEventListener('keydown', keepFocusInDialog)
    return () => {
      document.removeEventListener('keydown', keepFocusInDialog)
      previousFocus?.focus?.()
    }
  }, [isOpen, onClose])

  if (!isOpen) {
    return null
  }

  const total = getCartSubtotal(items)

  return (
    <div className="cart-layer">
      <button
        className="cart-backdrop"
        type="button"
        onClick={onClose}
        aria-label="Close shopping cart"
      />
      <aside
        className="cart-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        tabIndex="-1"
        ref={panelRef}
      >
        <div className="cart-panel-header">
          <div>
            <p className="eyebrow">YOUR GOOD MOOD, TO GO</p>
            <h2 id="cart-title">Your cart</h2>
          </div>
          <button
            className="cart-close"
            type="button"
            onClick={onClose}
            aria-label="Close shopping cart"
          >
            ×
          </button>
        </div>

        {items.length > 0 ? (
          <>
            <div className="cart-items">
              {items.map(({ key, pizza, quantity, customization, unitPrice }) => (
                <article className="cart-item" key={key}>
                  <img src={pizza.image} alt="" className="cart-item-image" />
                  <div className="cart-item-info">
                    <h3>{pizza.name}</h3>
                    <p>
                      {customization?.size?.label} · {customization?.crust?.label}
                    </p>
                    {customization?.toppings?.length > 0 && (
                      <p>
                        Extra: {customization.toppings
                          .map((topping) => topping.label)
                          .join(', ')}
                      </p>
                    )}
                    <p>₹{unitPrice} each</p>
                    <div className="quantity-control">
                      <button
                        type="button"
                        onClick={() => onQuantityChange(key, -1)}
                        aria-label={`Decrease ${pizza.name} quantity`}
                      >
                        −
                      </button>
                      <span
                        key={quantity}
                        className="quantity-value"
                        aria-live="polite"
                      >
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onQuantityChange(key, 1)}
                        aria-label={`Increase ${pizza.name} quantity`}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="cart-item-end">
                    <strong>₹{unitPrice * quantity}</strong>
                    <button
                      className="remove-item"
                      type="button"
                      onClick={() => onRemove(key)}
                    >
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>
            <div className="cart-total">
              <span>Subtotal</span>
              <strong>₹{total.toLocaleString('en-IN')}</strong>
            </div>
            <p className="cart-note">
              Delivery and taxes are calculated at checkout.
            </p>
            <button
              className="primary-button cart-checkout-button"
              type="button"
              onClick={onCheckout}
            >
              Continue to checkout
            </button>
          </>
        ) : (
          <div className="cart-empty">
            <span aria-hidden="true">🍕</span>
            <h3>Your cart is taking a nap.</h3>
            <p>Add a pizza and we’ll get the oven going.</p>
            <button className="primary-button" type="button" onClick={onClose}>
              Explore the menu
            </button>
          </div>
        )}
      </aside>
    </div>
  )
}

function AboutSection() {
  return (
    <section className="about-section" id="about">
      <div className="about-content section-wrap">
        <div className="about-stamp" aria-hidden="true">
          <span>GOOD</span>
          <strong>FOOD</strong>
          <span>GOOD MOOD</span>
        </div>
        <div className="about-copy">
          <p className="eyebrow">
            <span className="eyebrow-line" />
            A LITTLE ABOUT US
          </p>
          <h2>
            Real dough.
            <br />
            <span>Real good.</span>
          </h2>
          <p>
            We believe a great pizza starts with time, good ingredients and a
            generous helping of joy. Every CRUSTO pie is stretched by hand,
            topped with care and baked hot when you order.
          </p>
          <div className="about-stats">
            <div>
              <strong>24h</strong>
              <span>slow-rise dough</span>
            </div>
            <div>
              <strong>100%</strong>
              <span>good ingredients</span>
            </div>
            <div>
              <strong>0%</strong>
              <span>boring bites</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <a className="brand footer-brand" href="#home" aria-label="Crusto home">
        <span className="brand-mark" aria-hidden="true">
          C
        </span>
        <span>
          CRUSTO<span className="brand-dot">.</span>
        </span>
      </a>
      <p>Good pizza. Good mood. See you at the next slice.</p>
      <a className="back-to-top" href="#home">
        Back to top ↑
      </a>
      <span className="copyright">© 2025 CRUSTO PIZZA CO.</span>
    </footer>
  )
}

function HomePage({
  cartItems,
  onAddToCart,
  onChangeQuantity,
  onRemoveFromCart,
}) {
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [sortOrder, setSortOrder] = useState('featured')
  const [selectedPizza, setSelectedPizza] = useState(null)
  const [toastMessage, setToastMessage] = useState('')
  const navigate = useNavigate()
  const closeCart = useCallback(() => setIsCartOpen(false), [])
  const closeCustomization = useCallback(() => setSelectedPizza(null), [])

  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      document
        .querySelectorAll('.stage3-home [data-reveal]')
        .forEach((target) => target.classList.add('is-visible'))
      return undefined
    }

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            revealObserver.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 },
    )
    const revealTargets = document.querySelectorAll(
      '.stage3-home [data-reveal]',
    )

    revealTargets.forEach((target) => revealObserver.observe(target))
    return () => revealObserver.disconnect()
  }, [])

  useEffect(() => {
    if (!toastMessage) {
      return undefined
    }

    const timeoutId = window.setTimeout(() => setToastMessage(''), 2400)
    return () => window.clearTimeout(timeoutId)
  }, [toastMessage])

  const itemCount = getCartItemCount(cartItems)
  const visiblePizzas = sortPizzas(
    filterPizzas(pizzas, searchTerm, activeCategory),
    sortOrder,
  )

  function addToCart(pizza, customization) {
    onAddToCart(pizza, customization)
    setToastMessage(`${pizza.name} added to your cart`)
    closeCustomization()
  }

  function goToCheckout() {
    setIsCartOpen(false)
    navigate('/checkout')
  }

  return (
    <>
      <div className="page-shell stage3-home">
        <Header
          itemCount={itemCount}
          onCartOpen={() => setIsCartOpen(true)}
        />
        <main>
          <Hero />
          <SpecialsSection onAdd={addToCart} />
          <MenuSection
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            sortOrder={sortOrder}
            onSortChange={setSortOrder}
            visiblePizzas={visiblePizzas}
            onAdd={addToCart}
            onCustomize={setSelectedPizza}
          />
          <ReviewsSection />
          <AboutSection />
        </main>
        <Footer />
      </div>
      <CartPanel
        isOpen={isCartOpen}
        items={cartItems}
        onClose={closeCart}
        onQuantityChange={onChangeQuantity}
        onRemove={onRemoveFromCart}
        onCheckout={goToCheckout}
      />
      {selectedPizza && (
        <ProductCustomizationModal
          pizza={selectedPizza}
          onClose={closeCustomization}
          onAdd={addToCart}
        />
      )}
      {toastMessage && (
        <div className="stage3-toast" role="status" aria-live="polite">
          <span aria-hidden="true">✓</span>
          {toastMessage}
        </div>
      )}
    </>
  )
}

export default HomePage
