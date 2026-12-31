export function filterPizzas(pizzas, searchTerm = '', category = 'all') {
  const normalizedSearch = searchTerm.trim().toLowerCase()

  return pizzas.filter((pizza) => {
    const matchesSearch = pizza.name.toLowerCase().includes(normalizedSearch)
    const matchesCategory =
      category === 'all' || pizza.categories.includes(category)

    return matchesSearch && matchesCategory
  })
}

export function sortPizzas(pizzas, sortOrder = 'featured') {
  if (sortOrder === 'price-ascending') {
    return [...pizzas].sort((first, second) => first.price - second.price)
  }

  if (sortOrder === 'price-descending') {
    return [...pizzas].sort((first, second) => second.price - first.price)
  }

  return [...pizzas]
}

export function getPizzaUnitPrice(pizza, customization = {}) {
  const size = pizza.sizes?.find(
    (availableSize) => availableSize.id === customization.size?.id,
  )
  const sizePrice = size?.priceAdjustment ?? 0
  const crustPrice = customization.crust?.price ?? 0
  const toppingsPrice = (customization.toppings ?? []).reduce(
    (total, topping) => total + topping.price,
    0,
  )

  return pizza.price + sizePrice + crustPrice + toppingsPrice
}

function getCartLineKey(pizza, customization = {}) {
  const toppingIds = (customization.toppings ?? [])
    .map((topping) => topping.id)
    .sort()

  return [
    pizza.id,
    customization.size?.id ?? 'regular',
    customization.crust?.id ?? 'classic',
    ...toppingIds,
  ].join(':')
}

function getDefaultCustomization(pizza, customization = {}) {
  return {
    size: customization.size ?? pizza.sizes?.[0],
    crust: customization.crust ?? { id: 'classic', label: 'Classic' },
    toppings: customization.toppings ?? [],
  }
}

function getExistingCartLineKey(item) {
  return item.key ?? getCartLineKey(item.pizza, item.customization)
}

export function addPizzaToCart(cartItems, pizza, customization) {
  const selectedCustomization = getDefaultCustomization(pizza, customization)
  const key = getCartLineKey(pizza, selectedCustomization)
  const existingItem = cartItems.find(
    (item) => getExistingCartLineKey(item) === key,
  )

  if (existingItem) {
    return cartItems.map((item) =>
      getExistingCartLineKey(item) === key
        ? { ...item, quantity: item.quantity + 1 }
        : item,
    )
  }

  return [
    ...cartItems,
    {
      key,
      pizza,
      quantity: 1,
      customization: selectedCustomization,
      unitPrice: getPizzaUnitPrice(pizza, selectedCustomization),
    },
  ]
}

export function changeCartQuantity(cartItems, itemKey, amount) {
  return cartItems.flatMap((item) => {
    if (getExistingCartLineKey(item) !== itemKey && item.pizza.id !== itemKey) {
      return [item]
    }

    const quantity = item.quantity + amount
    return quantity > 0 ? [{ ...item, quantity }] : []
  })
}

export function removePizzaFromCart(cartItems, itemKey) {
  return cartItems.filter(
    (item) => getExistingCartLineKey(item) !== itemKey && item.pizza.id !== itemKey,
  )
}

export function getCartItemCount(cartItems) {
  return cartItems.reduce((sum, item) => sum + item.quantity, 0)
}

export function getCartSubtotal(cartItems) {
  return cartItems.reduce(
    (sum, item) =>
      sum +
      (item.unitPrice ?? getPizzaUnitPrice(item.pizza, item.customization)) *
        item.quantity,
    0,
  )
}
