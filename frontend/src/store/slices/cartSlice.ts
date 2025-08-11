import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { CartState, CartItem, Product } from '@/types'

const initialState: CartState = {
  items: [],
  total: 0,
  isLoading: false,
  error: null,
}

// Helper function to calculate total
const calculateTotal = (items: CartItem[]): number => {
  return items.reduce((total, item) => total + (item.price * item.quantity), 0)
}

// Async thunks
export const fetchCart = createAsyncThunk(
  'cart/fetchCart',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/cart')
      
      if (!response.ok) {
        throw new Error('Failed to fetch cart')
      }
      
      const result = await response.json()
      return result.data
    } catch (error) {
      return rejectWithValue('Failed to fetch cart')
    }
  }
)

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ productId, quantity }: { productId: string; quantity: number }, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/cart/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId, quantity }),
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to add item to cart')
      }
      
      const result = await response.json()
      return result.data
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to add item to cart')
    }
  }
)

export const updateCartItem = createAsyncThunk(
  'cart/updateCartItem',
  async ({ itemId, quantity }: { itemId: string; quantity: number }, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/cart/items/${itemId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ quantity }),
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to update cart item')
      }
      
      const result = await response.json()
      return result.data
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to update cart item')
    }
  }
)

export const removeFromCart = createAsyncThunk(
  'cart/removeFromCart',
  async (itemId: string, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/cart/items/${itemId}`, {
        method: 'DELETE',
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to remove item from cart')
      }
      
      return itemId
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to remove item from cart')
    }
  }
)

export const clearCart = createAsyncThunk(
  'cart/clearCart',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/cart/clear', {
        method: 'DELETE',
      })
      
      if (!response.ok) {
        throw new Error('Failed to clear cart')
      }
      
      return null
    } catch (error) {
      return rejectWithValue('Failed to clear cart')
    }
  }
)

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    // Local cart operations (when not logged in)
    addItemLocally: (state, action: PayloadAction<{ product: Product; quantity: number }>) => {
      const { product, quantity } = action.payload
      const existingItem = state.items.find(item => item.productId === product.id)
      
      if (existingItem) {
        existingItem.quantity += quantity
      } else {
        const newItem: CartItem = {
          id: `local-${Date.now()}`,
          productId: product.id,
          product,
          quantity,
          price: product.price,
        }
        state.items.push(newItem)
      }
      
      state.total = calculateTotal(state.items)
    },
    updateItemLocally: (state, action: PayloadAction<{ itemId: string; quantity: number }>) => {
      const { itemId, quantity } = action.payload
      const item = state.items.find(item => item.id === itemId)
      
      if (item) {
        if (quantity <= 0) {
          state.items = state.items.filter(item => item.id !== itemId)
        } else {
          item.quantity = quantity
        }
        state.total = calculateTotal(state.items)
      }
    },
    removeItemLocally: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.id !== action.payload)
      state.total = calculateTotal(state.items)
    },
    clearCartLocally: (state) => {
      state.items = []
      state.total = 0
    },
    syncCartFromStorage: (state) => {
      try {
        const savedCart = localStorage.getItem('cart')
        if (savedCart) {
          const parsedCart = JSON.parse(savedCart)
          state.items = parsedCart.items || []
          state.total = calculateTotal(state.items)
        }
      } catch (error) {
        console.error('Failed to sync cart from storage:', error)
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Cart
      .addCase(fetchCart.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.isLoading = false
        state.error = null
        if (action.payload) {
          state.items = action.payload.items || []
          state.total = action.payload.total || calculateTotal(state.items)
        }
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })
      
      // Add to Cart
      .addCase(addToCart.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.isLoading = false
        state.error = null
        if (action.payload) {
          state.items = action.payload.items || []
          state.total = action.payload.total || calculateTotal(state.items)
        }
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })
      
      // Update Cart Item
      .addCase(updateCartItem.fulfilled, (state, action) => {
        if (action.payload) {
          state.items = action.payload.items || []
          state.total = action.payload.total || calculateTotal(state.items)
        }
      })
      
      // Remove from Cart
      .addCase(removeFromCart.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item.id !== action.payload)
        state.total = calculateTotal(state.items)
      })
      
      // Clear Cart
      .addCase(clearCart.fulfilled, (state) => {
        state.items = []
        state.total = 0
      })
  },
})

export const {
  clearError,
  addItemLocally,
  updateItemLocally,
  removeItemLocally,
  clearCartLocally,
  syncCartFromStorage,
} = cartSlice.actions

export default cartSlice.reducer
