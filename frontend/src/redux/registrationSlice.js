import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  registrations: [],
  currentRegistration: null,
  loading: false,
  error: null
};

const registrationSlice = createSlice({
  name: 'registrations',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setRegistrations: (state, action) => {
      state.registrations = action.payload;
      state.loading = false;
      state.error = null;
    },
    setCurrentRegistration: (state, action) => {
      state.currentRegistration = action.payload;
      state.loading = false;
      state.error = null;
    },
    addRegistration: (state, action) => {
      state.registrations.unshift(action.payload);
    },
    updateRegistration: (state, action) => {
      const index = state.registrations.findIndex(r => r._id === action.payload._id);
      if (index !== -1) {
        state.registrations[index] = action.payload;
      }
      if (state.currentRegistration && state.currentRegistration._id === action.payload._id) {
        state.currentRegistration = action.payload;
      }
    },
    deleteRegistration: (state, action) => {
      state.registrations = state.registrations.filter(r => r._id !== action.payload);
      if (state.currentRegistration && state.currentRegistration._id === action.payload) {
        state.currentRegistration = null;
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
  setRegistrations,
  setCurrentRegistration,
  addRegistration,
  updateRegistration,
  deleteRegistration,
  setError,
  clearError
} = registrationSlice.actions;

export default registrationSlice.reducer;
