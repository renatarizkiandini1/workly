import { useState, useCallback } from 'react';

export const useNotification = () => {
  const [notification, setNotification] = useState({
    isOpen: false,
    type: 'loading',
    message: ''
  });

  const showLoading = useCallback((message = 'Memproses...') => {
    setNotification({
      isOpen: true,
      type: 'loading',
      message
    });
  }, []);

  const showSuccess = useCallback((message) => {
    setNotification({
      isOpen: true,
      type: 'success',
      message
    });
  }, []);

  const showError = useCallback((message) => {
    setNotification({
      isOpen: true,
      type: 'error',
      message
    });
  }, []);

  const hideNotification = useCallback(() => {
    setNotification({
      isOpen: false,
      type: 'loading',
      message: ''
    });
  }, []);

  return {
    notification,
    showLoading,
    showSuccess,
    showError,
    hideNotification
  };
};
