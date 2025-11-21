import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  events: [],
  currentEvent: null,
  loading: false,
  error: null
};

const eventSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setEvents: (state, action) => {
      state.events = action.payload;
      state.loading = false;
      state.error = null;
    },
    setCurrentEvent: (state, action) => {
      state.currentEvent = action.payload;
      state.loading = false;
      state.error = null;
    },
    addEvent: (state, action) => {
      state.events.unshift(action.payload);
    },
    updateEvent: (state, action) => {
      const index = state.events.findIndex(e => e._id === action.payload._id);
      if (index !== -1) {
        state.events[index] = action.payload;
      }
      if (state.currentEvent && state.currentEvent._id === action.payload._id) {
        state.currentEvent = action.payload;
      }
    },
    deleteEvent: (state, action) => {
      state.events = state.events.filter(e => e._id !== action.payload);
      if (state.currentEvent && state.currentEvent._id === action.payload) {
        state.currentEvent = null;
      }
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    clearError: (state) => {
      state.error = null;
    }
  }
});

export const {
  setLoading,
  setEvents,
  setCurrentEvent,
  addEvent,
  updateEvent,
  deleteEvent,
  setError,
  clearError
} = eventSlice.actions;

export default eventSlice.reducer;
