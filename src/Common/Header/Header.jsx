// import "./Header.css";
// import logo from "../../assets/logo.png";
// import { IoSearch } from "react-icons/io5";
// import { IoMdCart } from "react-icons/io";
// import { FaHeart } from "react-icons/fa";
// import { Link, useNavigate } from "react-router-dom";
// import { useState, useContext } from "react";
// import LoginModal from "../../Components/Login/LoginModal";
// import { UserContext } from "../../Context/UserContext";
// import { useCart } from "../../Context/CartContext";
// import { useWishlist } from "../../Context/WishListContext";

// export default function Header() {
//   const { user, setUser } = useContext(UserContext);
//   const { cartCount } = useCart();
//   const { wishlist } = useWishlist();

//   const [showLoginPopup, setShowLoginPopup] = useState(false);
//   const navigate = useNavigate();

//   const handleLoginClick = () => setShowLoginPopup(true);
//   const handleCartClick = () => navigate("/cart");
//   const handleWishlistClick = () => navigate("/wishlist");

//   return (
//     <header className="header">
//       <div className="header-logo">
//         <Link to="/">
//           <img src={logo} alt="Logo" />
//         </Link>
//       </div>

//       <div className="header-search">
//         <input
//           type="text"
//           placeholder="Search for products, brands and more"
//         />
//         <button className="search-button">
//           <IoSearch />
//         </button>
//       </div>

//       <div className="header-actions">
//         <div className="header-login">
//           {user?.full_name ? (
//             <span
//               onClick={() => navigate("/dashboard")}
//               style={{
//                 fontWeight: "bold",
//                 color: "#007bff",
//                 cursor: "pointer",
//               }}
//             >
//               Hi, {user.full_name.split(" ")[0]}
//             </span>
//           ) : (
//             <button onClick={handleLoginClick}>Login</button>
//           )}
//         </div>

//         <div className="header-wishlist" onClick={handleWishlistClick}>
//           <FaHeart className="wishlisticon" />
//           {wishlist.length > 0 && (
//             <span className="wishlist-badge">{wishlist.length}</span>
//           )}
//         </div>

//         <div className="header-cart" onClick={handleCartClick}>
//           <IoMdCart className="carticon" />
//           {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
//         </div>
//       </div>

//       {showLoginPopup && (
//         <LoginModal
//           onClose={() => setShowLoginPopup(false)}
//           onLoginSuccess={(user) => {
//             localStorage.setItem("user", JSON.stringify(user));
//             setUser(user);
//           }}
//         />
//       )}
//     </header>
//   );
// }

import "./Header.css";
import { FaLink } from "react-icons/fa6";
import { FaSearch, FaHome, FaThLarge, FaTags, FaTicketAlt } from "react-icons/fa";
import { useState, useEffect, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import SearchPopup from "../../Components/SearchPopup/SearchPopup"
import LoginModal from "../../Components/Login/LoginModal";
import { useCart } from "../../Context/CartContext";
import { UserContext } from "../../Context/UserContext";
import { IoMdHome } from "react-icons/io";
import { useSearchParams } from "react-router-dom";
import { IoMdCart } from "react-icons/io";
import logo from "../../../public/logo.png";
import { FaHeart } from "react-icons/fa";
import { useWishlist } from "../../Context/WishListContext";

const Header = ({ categories, tagsData }) => {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("search") || "";
  const { cartCount } = useCart();
  const { user, setUser } = useContext(UserContext);
  const navigate = useNavigate();
  const { wishlist } = useWishlist();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [showLoginPopup, setShowLoginPopup] = useState(false);

  console.log(categories, "head");

  const handleSearchFocus = () => setShowPopup(true);

  const handleClickOutside = (e) => {
    if (!e.target.closest(".search-wrapper")) {
      setShowPopup(false);
    }
  };

  const handleLogoClick = () => navigate('/');
  const handlenavigate = () => navigate("/cart");
  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);
  const toggleLoginPopup = () => setShowLoginPopup(true);
  const handleWishlistClick = () => navigate("/wishlist");
  useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  return (
    <div>
      <header className="main-header">
        <div className="container">
          <div className="headertop">
            <div className="logodiv">
              <div className="logo" onClick={handleLogoClick}>
                <img src={logo} alt="StockYard Logo" />
              </div>
            </div>

            <div className="header-right flex align-center">
              <div className="toggle" onClick={toggleSidebar}>
                <span></span><span></span><span></span>
              </div>

              <div className="search-wrapper" style={{ position: "relative" }}>
                <form
                  action="/search"
                  className="searchfrom"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const query = e.target.elements.searchInput.value.trim();
                    if (query) {
                      const prevSearches = JSON.parse(localStorage.getItem("recentSearches")) || [];
                      const updatedSearches = [query, ...prevSearches.filter(q => q !== query)].slice(0, 5);
                      localStorage.setItem("recentSearches", JSON.stringify(updatedSearches));
                      navigate(`/shop?search=${encodeURIComponent(query)}`);
                      setShowPopup(false);
                    }
                  }}
                >
                  <div className="search-input-wrapper">
                    <div className="searchinput">
                      <input
                        id="filter_users"
                        name="searchInput"
                        type="text"
                        placeholder="Search for products..."
                        onFocus={handleSearchFocus}
                        defaultValue={searchQuery}
                      />
                    </div>
                    <div className="searchbtn">
                      <button type="submit" className="search-button">
                        <FaSearch />
                      </button>
                    </div>
                  </div>
                </form>
                {showPopup && (
                  <SearchPopup
                    tagsData={tagsData}
                    categories={categories}
                    onClose={() => setShowPopup(false)} // <-- Pass this
                  />
                )}
              </div>

              <nav className="menu">
                <ul>
                  <li><Link to="/">Home</Link></li>
                  <Link to="/aboutus">About</Link>
                  <Link to="/contactus">Contact</Link>
                  <li onClick={toggleLoginPopup} style={{ cursor: "pointer" }}>
                    {user?.full_name ? `Hi, ${user.full_name.split(" ")[0]}` : "Login"}
                  </li>
                  <div className="header-wishlist" onClick={handleWishlistClick}>
                    <FaHeart className="wishlisticon" />
                    {wishlist.length > 0 && (
                      <span className="wishlist-badge">{wishlist.length}</span>
                    )}
                  </div>
                </ul>
              </nav>


              <div className="cart" onClick={handlenavigate}>
                <div className="cart-icon-wrapper">
                  <IoMdCart className="carticon" />
                  {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                </div>
              </div>
            </div>
          </div>
          <div className="mobileheader_top">
            <div className="logodiv">
              <div className="logo" onClick={handleLogoClick}>
                <img src={logo} alt="StockYard Logo" />
              </div>
            </div>

            <div className="headermobile-right flex align-center">
              <div className="toggle" onClick={toggleSidebar}>
                <span></span><span></span><span></span>
              </div>

              <div className="headerlogo">
                <img src={logo} alt="" />
              </div>

              <nav className="menu">
                <ul>
                  <li><Link to="/">Home</Link></li>
                  <Link to="/aboutus">About</Link>
                  <Link to="/contactus">Contact</Link>
                  <li onClick={toggleLoginPopup} style={{ cursor: "pointer" }}>
                    {user?.full_name ? `Hi, ${user.full_name.split(" ")[0]}` : "Login"}
                  </li>
                  <div className="header-wishlist" onClick={handleWishlistClick}>
                    <FaHeart className="wishlisticon" />
                    {wishlist.length > 0 && (
                      <span className="wishlist-badge">{wishlist.length}</span>
                    )}
                  </div>
                </ul>
              </nav>


              <div className="cart" onClick={handlenavigate}>
                <div className="cart-icon-wrapper">
                  <IoMdCart className="carticon" />
                  {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {isSidebarOpen && <div className="overlay" onClick={toggleSidebar}></div>}

      <div className={`mobile-sidebar ${isSidebarOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <img src={logo} alt="StockYard Logo" className="sidebar-logo" />
        </div>
        <ul className="sidebar-menu">
          <li><FaHome className="sidebar-icon" /><a href="/">Home</a></li>
          <li onClick={() => navigate("/product?per_page=12")}><FaThLarge className="sidebar-icon" /><span>All Categories</span></li>
          <li><FaTags className="sidebar-icon" /><a href="/brands">Explore All Brands</a></li>
          <li><FaTicketAlt className="sidebar-icon" /><a href="/coupons">Coupon Store</a></li>
        </ul>
      </div>

      {showLoginPopup &&
        <LoginModal
          onClose={() => setShowLoginPopup(false)}
          onLoginSuccess={(user) => {
            localStorage.setItem("user", JSON.stringify(user));
            setUser(user);
          }}
        />}
    </div>
  );
};

export default Header;
