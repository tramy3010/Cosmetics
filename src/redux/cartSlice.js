import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const product = action.payload;
      const existing = state.items.find((item) => item.product.id === product.id);

      if (existing) {
        existing.qty += 1;
      } else {
        state.items.push({ product, qty: 1 });
      }
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((item) => item.product.id !== action.payload);
    },
    decreaseQuantity(state, action) {
      const existing = state.items.find((item) => item.product.id === action.payload);
      if (!existing) return;

      if (existing.qty <= 1) {
        state.items = state.items.filter((item) => item.product.id !== action.payload);
      } else {
        existing.qty -= 1;
      }
    },
    updateQty(state, action) {
      const { id, delta } = action.payload;
      const existing = state.items.find((item) => item.product.id === id);
      if (!existing) return;

      existing.qty += delta;
      if (existing.qty <= 0) {
        state.items = state.items.filter((item) => item.product.id !== id);
      }
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  decreaseQuantity,
  updateQty,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
