// --- Create this new file in src/context/AuthContext.js ---

import React, { createContext, useState, useEffect, useContext } from 'react';

// The base URL of our backend
const API_URL = 'http://localhost:5000/api/auth';

export const AuthContext = createContext(null);

export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null); 
    const [loading, setLoading] = useState(true); 

    useEffect(() => {
        // Check local storage for a token on initial app load
        const token = localStorage.getItem('authToken');
        const email = localStorage.getItem('userEmail');

        if (token && email) {
            setUser({ email, token });
        }
        setLoading(false); // Done checking
    }, []);

    const login = async (email, password) => {
        try {
            const res = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();
            if (data.success) {
                setUser({ email: data.email, token: data.token });
                localStorage.setItem('authToken', data.token);
                localStorage.setItem('userEmail', data.email);
                return { success: true };
            } else {
                return { success: false, message: data.message };
            }
        } catch (err) {
            return { success: false, message: 'Server error' };
        }
    };

    const signup = async (email, password) => {
        try {
            const res = await fetch(`${API_URL}/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();
            if (data.success) {
                setUser({ email: data.email, token: data.token });
                localStorage.setItem('authToken', data.token);
                localStorage.setItem('userEmail', data.email);
                return { success: true };
            } else {
                return { success: false, message: data.message };
            }
        } catch (err) {
            return { success: false, message: 'Server error' };
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('authToken');
        localStorage.removeItem('userEmail');
    };

    const value = {
        user,
        loading,
        login,
        signup,
        logout,
    };

    // We don't render children until we've checked for a token
    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};