// Custom hook for generating unique IDs

import { useCallback } from 'react';

export const useId = () => {
  const generateId = useCallback(() => {
    return `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  return generateId;
};

