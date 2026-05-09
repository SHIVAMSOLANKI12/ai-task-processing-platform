import { createContext, useContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import api from "../api/axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            try {
                const decoded = jwtDecode(token);
                console.log("Token decoded:", decoded);
                // Check expiry
                if (decoded.exp * 1000 < Date.now()) {
                    console.warn("Token expired");
                    logout();
                } else {
                    setUser(decoded);
                }
            } catch (error) {
                console.error("Token decode failed:", error);
                logout();
            }
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        const response = await api.post("/auth/login", { email, password });
        const { token, user } = response.data.data;
        localStorage.setItem("token", token);
        setUser(user);
        return response.data;
    };

    const register = async (username, email, password) => {
        const response = await api.post("/auth/register", { username, email, password });
        return response.data;
    };

    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
