import "./BottomNavbar.css";
import { IoIosHome } from "react-icons/io";
import { FaSearch, FaHeart, FaUser } from "react-icons/fa";
import { PiShoppingBagOpenFill } from "react-icons/pi";
import { Link, useNavigate } from "react-router-dom";
import { useWishlist } from "../../Context/WishListContext";

const BottomNavbar = ({ active, setActive, toggleLoginPopup }) => {
    const navigate = useNavigate();
    const { wishlist } = useWishlist();

    const handleWishlistClick = () => navigate("/wishlist");

    const handleUserClick = () => {
        setActive("user");

        // Check if user is logged in
        const user = JSON.parse(localStorage.getItem("user"));
        if (user) {
            navigate("/dashboard"); // navigate if logged in
        } else {
            toggleLoginPopup(); // open login popup if not logged in
        }
    };

    return (
        <div className="bottom-navbar">
            <Link
                to="/"
                className={`botnav-icon ${active === "home" ? "active" : ""}`}
                onClick={() => setActive("home")}
            >
                <IoIosHome />
            </Link>

            <Link
                to="/search"
                className={`botnav-icon ${active === "search" ? "active" : ""}`}
                onClick={() => setActive("search")}
            >
                <FaSearch />
            </Link>

            <Link
                to="/shop"
                className={`nav-item ${active === "shop" ? "active" : ""}`}
                onClick={() => setActive("shop")}
            >
                <PiShoppingBagOpenFill />
            </Link>

            <div
                className={`nav-item ${active === "wishlist" ? "active" : ""}`}
                onClick={handleWishlistClick}
            >
                <FaHeart className="wishlisticon" />
                {wishlist.length > 0 && (
                    <span className="wishlist-badge">{wishlist.length}</span>
                )}
            </div>

            <div
                className={`botnav-icon ${active === "user" ? "active" : ""}`}
                onClick={handleUserClick}
                style={{ cursor: "pointer" }}
            >
                <FaUser />
            </div>
        </div>
    );
};

export default BottomNavbar;
