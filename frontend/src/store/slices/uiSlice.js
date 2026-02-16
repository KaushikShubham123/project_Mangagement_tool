import { createSlice } from '@reduxjs/toolkit';

let toastId = 0;

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    toasts: [],
    activeModal: null, // e.g. 'createProject', 'createTask', 'taskDetail'
    modalData: null,
  },
  reducers: {
    addToast: (state, action) => {
      state.toasts.push({
        id: ++toastId,
        type: action.payload.type || 'info', // success | error | info | warning
        message: action.payload.message,
        duration: action.payload.duration || 4000,
      });
    },
    removeToast: (state, action) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    openModal: (state, action) => {
      state.activeModal = action.payload.modal;
      state.modalData = action.payload.data || null;
    },
    closeModal: (state) => {
      state.activeModal = null;
      state.modalData = null;
    },
  },
});

export const { addToast, removeToast, openModal, closeModal } = uiSlice.actions;
export default uiSlice.reducer;
