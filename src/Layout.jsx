import Header from "./Common/Header/Header";
import Footer from "./Common/Footer/Footer";
import Navbar from "./Components/Navbar/Navbar";
import { useState, useContext } from "react";
import BottomNavbar from "./Components/BottomNavbar/BottomNavbar";
import LoginModal from "./Components/Login/LoginModal";
import { UserContext } from "./Context/UserContext";

const Layout = ({ children, categories, tagsData }) => {
    const [active, setActive] = useState("home");
    const [showLoginPopup, setShowLoginPopup] = useState(false);
    const { setUser } = useContext(UserContext);

    const toggleLoginPopup = () => setShowLoginPopup(true);

    return (
        <>
            <Header 
                categories={categories} 
                tagsData={tagsData} 
                toggleLoginPopup={toggleLoginPopup} 
            />
            <Navbar categories={categories} />
            {children}
            <Footer categories={categories} />
            <BottomNavbar 
                active={active} 
                setActive={setActive} 
                toggleLoginPopup={toggleLoginPopup} 
            />

            {showLoginPopup && (
                <LoginModal
                    onClose={() => setShowLoginPopup(false)}
                    onLoginSuccess={(user) => {
                        localStorage.setItem("user", JSON.stringify(user));
                        setUser(user);
                        setShowLoginPopup(false); 
                    }}
                />
            )}
        </>
    );
};

export default Layout;
