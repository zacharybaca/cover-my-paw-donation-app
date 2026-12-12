import { useContext } from 'react';
import { FetchDataContext } from '../contexts/FetchData/FetchDataContext.jsx';

export const useFetchData = () => {
  const context = useContext(FetchDataContext);
  if (!context) {
    throw new Error('useFetchData must be used within a FetchDataProvider');
  }
  return context;
};
