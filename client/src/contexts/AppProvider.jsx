import { ToastProvider } from './Toast/ToastProvider'; 
import { FetchDataProvider } from './FetchData/FetchDataProvider';
import { AuthProvider } from './Auth/AuthProvider';

export const AppProvider = ({ children }) => {
  return (
    <ToastProvider>
      <FetchDataProvider>
        <AuthProvider>{children}</AuthProvider>
      </FetchDataProvider>
    </ToastProvider>
  );
};
