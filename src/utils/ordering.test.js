import assert from 'node:assert/strict'
import test from 'node:test'
import {
  addPizzaToCart,
  changeCartQuantity,
  filterPizzas,
  getCartItemCount,
  getCartSubtotal,
  getPizzaUnitPrice,
  removePizzaFromCart,
  sortPizzas,
} from './ordering.js'
import { categories, pizzas } from '../data/pizzaData.js'

const menu = [
  {
    id: 'garden',
    name: 'Garden Pesto',
    price: 369,
    categories: ['veg', 'cheese'],
  },
  {
    id: 'pepperoni',
    name: 'Pepperoni Feast',
    price: 449,
    categories: ['non-veg', 'cheese'],
  },
]

test('menu products have supported categories and size choices', () => {
  const categoryIds = categories.map((category) => category.id)

  assert.equal(pizzas.length, 18)
  assert.deepEqual(categoryIds, [
    'all',
    'classic',
    'veg',
    'non-veg',
    'cheese',
    'signature',
  ])
  assert.ok(
    pizzas.every(
      (pizza) =>
        pizza.categories.length > 0 &&
        pizza.categories.every((category) => categoryIds.includes(category)) &&
        pizza.sizes.length > 0,
    ),
  )
})

test('filters pizza names without case sensitivity and combines category filters', () => {
  assert.deepEqual(
    filterPizzas(menu, 'PEPPER', 'non-veg').map((pizza) => pizza.id),
    ['pepperoni'],
  )
  assert.deepEqual(filterPizzas(menu, 'garden', 'non-veg'), [])
})

test('sorts pizzas by price without changing the source array', () => {
  const sorted = sortPizzas(menu, 'price-ascending')

  assert.deepEqual(sorted.map((pizza) => pizza.id), ['garden', 'pepperoni'])
  assert.deepEqual(menu.map((pizza) => pizza.id), ['garden', 'pepperoni'])
  assert.deepEqual(
    sortPizzas(menu, 'price-descending').map((pizza) => pizza.id),
    ['pepperoni', 'garden'],
  )
})

test('adding a pizza increases its existing cart quantity without mutating the cart', () => {
  const cart = [{ pizza: menu[0], quantity: 1 }]
  const updatedCart = addPizzaToCart(cart, menu[0])

  assert.equal(updatedCart[0].quantity, 2)
  assert.equal(cart[0].quantity, 1)
})

test('decreasing the last item removes it from the cart', () => {
  const cart = [{ pizza: menu[0], quantity: 1 }]

  assert.deepEqual(changeCartQuantity(cart, 'garden', -1), [])
})

test('cart count, subtotal, and removal reflect current cart items', () => {
  const cart = [
    { pizza: menu[0], quantity: 2 },
    { pizza: menu[1], quantity: 1 },
  ]

  assert.equal(getCartItemCount(cart), 3)
  assert.equal(getCartSubtotal(cart), 1187)
  assert.deepEqual(removePizzaFromCart(cart, 'garden'), [
    { pizza: menu[1], quantity: 1 },
  ])
})

test('customized sizes and toppings change prices and stay as separate cart lines', () => {
  const pizza = {
    ...menu[0],
    sizes: [
      { id: 'regular', label: 'Regular', priceAdjustment: 0 },
      { id: 'large', label: 'Large', priceAdjustment: 180 },
    ],
  }
  const largeOrder = {
    size: pizza.sizes[1],
    crust: { id: 'thin', label: 'Thin crust', price: 15 },
    toppings: [{ id: 'olives', label: 'Olives', price: 35 }],
  }
  const regularOrder = {
    size: pizza.sizes[0],
    crust: { id: 'classic', label: 'Classic' },
    toppings: [],
  }

  assert.equal(getPizzaUnitPrice(pizza, largeOrder), 599)
  let cart = addPizzaToCart([], pizza, largeOrder)
  cart = addPizzaToCart(cart, pizza, largeOrder)
  cart = addPizzaToCart(cart, pizza, regularOrder)

  assert.equal(cart.length, 2)
  assert.equal(cart[0].quantity, 2)
  assert.equal(getCartSubtotal(cart), 1567)
  assert.equal(
    changeCartQuantity(cart, cart[0].key, -1)[1].quantity,
    1,
  )
})
