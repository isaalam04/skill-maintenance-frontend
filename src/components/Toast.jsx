import toast from 'react-hot-toast';

// helper functions for showing toast notifications throughout the app
// wraps react-hot-toast so we can change the library later without updating every file

// shows a green success toast
export const showSuccess = (message) => toast.success(message);

// shows a red error toast
export const showError = (message) => toast.error(message);

// shows a loading toast — returns an id so you can dismiss it later
export const showLoading = (message) => toast.loading(message);

// dismisses a specific toast by id
export const dismissToast = (id) => toast.dismiss(id);