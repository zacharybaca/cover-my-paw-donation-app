import { createContext } from 'react';

export const FetchDataContext = createContext({
  fetcher: async (url, options = {}, fallbackError = 'An error occurred.') => {
    // Default fetcher function
  },
  isLoaded: false,
  setIsLoaded: () => {},
});
