import { createContext, useContext } from 'react';

export const RouteContext = createContext({ path: '/', navigate: () => {} });

export function useRoute() {
  return useContext(RouteContext);
}
