import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
};

const getItems = (state) => {
  if (!Array.isArray(state.items)) {
    state.items = [];
  }
  return state.items;
};

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    addFavorite(state, action) {
      const product = action.payload;
      const items = getItems(state);
      if (!items.some((item) => item?.id === product.id)) {
        items.push(product);
      }
    },
    removeFavorite(state, action) {
      state.items = getItems(state).filter((item) => item?.id !== action.payload);
    },
    toggleFavorite(state, action) {
      const product = action.payload;
      const items = getItems(state);
      state.items = items.some((item) => item?.id === product.id)
        ? items.filter((item) => item?.id !== product.id)
        : [...items, product];
    },
    clearFavorites(state) {
      state.items = [];
    },
  },
});

export const {
  addFavorite,
  removeFavorite,
  toggleFavorite,
  clearFavorites,
} = favoritesSlice.actions;

export default favoritesSlice.reducer;
