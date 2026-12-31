import { useCallback, useEffect, useState } from 'react'
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import IntroVideo from './components/IntroVideo.jsx'
import HomePage from './pages/HomePage.jsx'
import {
  AddressPage,
  CheckoutPage,
  LoginPage,
  OrderConfirmationPage,
} from './pages/Stage3Pages.jsx'
import {
  addPizzaToCart,
  changeCartQuantity,
  getCartSubtotal,
  removePizzaFromCart,
} from './utils/ordering.js'
import './pages/RouteTransitions.css'

const INTRO_SESSION_KEY = 'crusto-intro-played'

function shouldShowIntro() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return false
  }

  try {
    return !window.sessionStorage.getItem(INTRO_SESSION_KEY)
  } catch (error) {
    console.warn('Unable to read the CRUSTO intro session state.', error)
    return true
  }
}

function NotFoundPage() {
  return (
    <main className="not-found-page">
      <p className="eyebrow">404 · WRONG TURN</p>
      <h1>That slice isn’t on the menu.</h1>
      <p>The page you’re looking for may have moved or is no longer available.</p>
      <Link className="primary-button" to="/">
        Back to CRUSTO
      </Link>
    </main>
  )
}

function AppRoutes() {
  const [cartItems, setCartItems] = useState([])
  const [addresses, setAddresses] = useState([])
  const [selectedAddressId, setSelectedAddressId] = useState(null)
  const [demoOrder, setDemoOrder] = useState(null)
  const location = useLocation()
  const navigate = useNavigate()

  function saveAddress(address) {
    const savedAddress = {
      ...address,
      id: address.id || `address-${Date.now()}`,
    }

    setAddresses((currentAddresses) =>
      address.id
        ? currentAddresses.map((item) =>
            item.id === address.id ? savedAddress : item,
          )
        : [...currentAddresses, savedAddress],
    )
    setSelectedAddressId((currentId) => currentId ?? savedAddress.id)
  }

  function deleteAddress(addressId) {
    setAddresses((currentAddresses) =>
      currentAddresses.filter((address) => address.id !== addressId),
    )
    setSelectedAddressId((currentId) =>
      currentId === addressId ? null : currentId,
    )
  }

  function placeDemoOrder(paymentMethod) {
    const address = addresses.find(
      (item) => item.id === selectedAddressId,
    )
    const subtotal = getCartSubtotal(cartItems)
    const deliveryFee = 40

    if (!address) {
      navigate('/addresses')
      return
    }

    if (cartItems.length === 0) {
      navigate('/')
      return
    }

    setDemoOrder({
      orderNumber: `CR-${Date.now().toString().slice(-6)}`,
      items: cartItems,
      address,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      paymentMethod,
      estimatedDelivery: '30–40 minutes',
      isDemo: true,
    })
    setCartItems([])
    navigate('/order-confirmation')
  }

  return (
    <div className="route-transition" key={location.pathname}>
      <Routes location={location}>
        <Route
          path="/"
          element={
            <HomePage
              cartItems={cartItems}
              onAddToCart={(pizza, customization) =>
                setCartItems((current) =>
                  addPizzaToCart(current, pizza, customization),
                )
              }
              onChangeQuantity={(itemKey, amount) =>
                setCartItems((current) =>
                  changeCartQuantity(current, itemKey, amount),
                )
              }
              onRemoveFromCart={(itemKey) =>
                setCartItems((current) =>
                  removePizzaFromCart(current, itemKey),
                )
              }
            />
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/addresses"
          element={
            <AddressPage
              addresses={addresses}
              selectedAddressId={selectedAddressId}
              onSave={saveAddress}
              onDelete={deleteAddress}
              onSelect={setSelectedAddressId}
            />
          }
        />
        <Route
          path="/checkout"
          element={
            <CheckoutPage
              cartItems={cartItems}
              addresses={addresses}
              selectedAddressId={selectedAddressId}
              onSelectAddress={setSelectedAddressId}
              onContinueShopping={() => navigate('/')}
              onPlaceOrder={placeDemoOrder}
            />
          }
        />
        <Route
          path="/order-confirmation"
          element={
            demoOrder ? (
              <OrderConfirmationPage
                order={demoOrder}
                onContinueShopping={() => navigate('/')}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  )
}

function App() {
  const [showIntro, setShowIntro] = useState(shouldShowIntro)
  const finishIntro = useCallback(() => setShowIntro(false), [])

  useEffect(() => {
    if (!showIntro) {
      return
    }

    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, 'true')
    } catch (error) {
      console.warn('Unable to save the CRUSTO intro session state.', error)
    }
  }, [showIntro])

  return (
    <BrowserRouter>
      <div inert={showIntro} aria-hidden={showIntro}>
        <AppRoutes />
      </div>
      {showIntro && <IntroVideo onComplete={finishIntro} />}
    </BrowserRouter>
  )
}

export default App
