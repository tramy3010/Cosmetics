import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  morning: [],
  night: [],
  reminders: {
    AM: false,
    PM: false,
    times: { AM: '08:00', PM: '21:00' },
    notificationIds: {},
  },
};

const getReminders = (state) => {
  if (!state.reminders || typeof state.reminders !== 'object') {
    state.reminders = {};
  }
  return state.reminders;
};

const getSlotItems = (state, slot) => {
  if (!Array.isArray(state[slot])) {
    state[slot] = [];
  }
  return state[slot];
};

const routineSlice = createSlice({
  name: 'routine',
  initialState,
  reducers: {
    addRoutineProduct(state, action) {
      const { period, product } = action.payload;
      const slot = period === 'evening' ? 'night' : period;
      if (!['morning', 'night'].includes(slot)) return;

      const items = getSlotItems(state, slot);
      if (!items.some((item) => item?.id === product.id)) {
        items.push(product);
      }
    },
    addToRoutine(state, action) {
      const { slot, product } = action.payload;
      if (!['morning', 'night'].includes(slot)) return;
      const items = getSlotItems(state, slot);
      if (!items.some((item) => item?.id === product.id)) {
        items.push(product);
      }
    },
    removeRoutineProduct(state, action) {
      const { period, slot = period, productId } = action.payload;
      const targetSlot = slot === 'evening' ? 'night' : slot;
      if (!['morning', 'night'].includes(targetSlot)) return;
      state[targetSlot] = getSlotItems(state, targetSlot).filter(
        (item) => item?.id !== productId
      );
    },
    removeFromRoutine(state, action) {
      const { slot, productId } = action.payload;
      if (!['morning', 'night'].includes(slot)) return;
      state[slot] = getSlotItems(state, slot).filter((item) => item?.id !== productId);
    },
    setReminderEnabled(state, action) {
      const { period, enabled } = action.payload;
      getReminders(state)[period] = enabled;
    },
    setReminderTime(state, action) {
      const { period, time } = action.payload;
      const reminders = getReminders(state);
      if (!reminders.times || typeof reminders.times !== 'object') {
        reminders.times = {};
      }
      reminders.times[period] = time;
    },
    setReminderNotificationId(state, action) {
      const { period, notificationId } = action.payload;
      const reminders = getReminders(state);
      if (!reminders.notificationIds || typeof reminders.notificationIds !== 'object') {
        reminders.notificationIds = {};
      }
      if (notificationId) {
        reminders.notificationIds[period] = notificationId;
      } else {
        delete reminders.notificationIds[period];
      }
    },
    clearRoutine(state) {
      state.morning = [];
      state.night = [];
      state.reminders = {};
    },
  },
});

export const {
  addRoutineProduct,
  addToRoutine,
  removeRoutineProduct,
  removeFromRoutine,
  setReminderEnabled,
  setReminderTime,
  setReminderNotificationId,
  clearRoutine,
} = routineSlice.actions;

export default routineSlice.reducer;
