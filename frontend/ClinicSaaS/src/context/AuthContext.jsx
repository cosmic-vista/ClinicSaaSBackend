import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { AuthContext } from './authContext';

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchMe = useCallback(async () => {
        try {
            const { data } = await api.get('/auth/me');
            if (data.success) {
                setUser(data.user);
            }
        } catch {
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchMe();
    }, [fetchMe]);

    const login = async (formData) => {
        const { data } = await api.post('/auth/login', formData);
        if (data.success) {
            setUser(data.user);
        }
        return data;
    };

    const register = async (formData) => {
        const { data } = await api.post('/auth/register', formData);
        if (data.success) {
            setUser(data.user);
        }
        return data;
    };

    const googleLogin = async (credential) => {
        const { data } = await api.post('/auth/google', { credential });
        if (data.success) {
            setUser(data.user);
        }
        return data;
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
        } finally {
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, googleLogin, logout, setUser }}>
            {children}
        </AuthContext.Provider>
    );
}
