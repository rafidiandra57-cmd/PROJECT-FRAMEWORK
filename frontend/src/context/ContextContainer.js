import { createContext, useContext } from 'react';

// Auth Context
export const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

// Cart Context
export const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);
