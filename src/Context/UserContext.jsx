import { createContext, useEffect, useState } from "react";

export const UserContext = createContext(null);

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [pendingCheckout, setPendingCheckout] = useState(null); 



    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        const handleLogin = () => {
            const newUser = localStorage.getItem("user");
            if (newUser) {
                setUser(JSON.parse(newUser));
            }
        };

        window.addEventListener("user-logged-in", handleLogin);
        return () => window.removeEventListener("user-logged-in", handleLogin);
    }, []);

    return (
        <UserContext.Provider value={{
            user,
            setUser,
            isLoginModalOpen,
            setIsLoginModalOpen,
            pendingCheckout,
            setPendingCheckout, 
        }}>
            {children}
        </UserContext.Provider>
    );
};
