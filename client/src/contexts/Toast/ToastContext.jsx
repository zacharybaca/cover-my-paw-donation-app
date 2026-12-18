import { createContext } from 'react';

export const ToastContext = createContext({
  showToast: (type, message, duration) => {
    // Default showToast function
  },
});
