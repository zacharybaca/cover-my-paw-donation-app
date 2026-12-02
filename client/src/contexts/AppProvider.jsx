import { FetchDataProvider } from './FetchData/FetchDataProvider';
import { AuthProvider } from './Auth/AuthProvider';

export const AppProvider = ({ children }) => {
  return (
    <FetchDataProvider>
      <AuthProvider>{children}</AuthProvider>
    </FetchDataProvider>
  );
};
