import { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem('qb_token') || null);
    const [customer, setCustomer] = useState(
        localStorage.getItem('qb_customer')
            ? JSON.parse(localStorage.getItem('qb_customer'))
            : null
    );

    const login = (userData, userToken) => {
        setCustomer(userData);
        setToken(userToken);
        localStorage.setItem('qb_customer', JSON.stringify(userData));
        localStorage.setItem('qb_token', userToken);
    };

    const logout = () => {
        setCustomer(null);
        setToken(null);
        localStorage.removeItem('qb_customer');
        localStorage.removeItem('qb_token');
    };

    return (
        <AuthContext.Provider value={{ customer, token, login, logout, isAuthenticated: !!token }}>
            {children}
        </AuthContext.Provider>
    );
};
