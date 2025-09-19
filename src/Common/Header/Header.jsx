import "./Header.css";
import { FaLink } from "react-icons/fa6";
import { FaSearch, FaHome, FaThLarge, FaTags, FaTicketAlt } from "react-icons/fa";
import { useState, useEffect, useContext } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import SearchPopup from "../../Components/SearchPopup/SearchPopup";
import LoginModal from "../../Components/Login/LoginModal";
import { useCart } from "../../Context/CartContext";
import { UserContext } from "../../Context/UserContext";
import { IoMdCart } from "react-icons/io";
import logo from "../../../public/logo.png";
import { FaHeart } from "react-icons/fa";
import { useWishlist } from "../../Context/WishListContext";
import { CiGlobe } from "react-icons/ci";
import { useLocation } from "react-router-dom";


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
  const [activeCategory, setActiveCategory] = useState(null);
  const [currentLang, setCurrentLang] = useState("en");
  const location = useLocation();
  const [searchValue, setSearchValue] = useState(searchQuery);

  const handleSearchFocus = () => setShowPopup(true);

  const handleClickOutside = (e) => {
    if (!e.target.closest(".search-wrapper")) {
      setShowPopup(false);
    }
  };

  const handleLogoClick = () => navigate("/");
  const handlenavigate = () => navigate("/cart");
  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);
  const toggleLoginPopup = () => setShowLoginPopup(true);
  const handleWishlistClick = () => navigate("/wishlist");

  useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  useEffect(() => {
    if (location.pathname === "/") {
      setSearchValue("");
      setSearchValue(searchQuery);
    }
  }, [location, searchQuery]);
  const toggleLanguage = () => {
    const newLang = currentLang === "en" ? "ar" : "en";
    const select = document.querySelector(".goog-te-combo");
    if (select) {
      select.value = newLang;
      select.dispatchEvent(new Event("change"));
    }

    // Update direction
    if (newLang === "ar") {
      document.body.setAttribute("dir", "rtl");
    } else {
      document.body.setAttribute("dir", "ltr");
    }

    setCurrentLang(newLang);
  };

  // ✅ Translate function
  const translateTo = (lang) => {
    const select = document.querySelector(".goog-te-combo");
    if (select) {
      select.value = lang;
      select.dispatchEvent(new Event("change"));
    }

    // Set RTL for Arabic, LTR for English
    if (lang === "ar") {
      document.body.setAttribute("dir", "rtl");
    } else {
      document.body.setAttribute("dir", "ltr");
    }
  };

  const buildCategoryPaths = (categories) => {
    return categories.map((category) => ({
      id: category.id,
      name: category.title,
      imageUrl: category.image_url || null,
      path: { categoryId: category.id },
    }));
  };

  const generateUrlFromPath = (path) => {
    const params = new URLSearchParams();
    if (path.categoryId) params.set("category_id", path.categoryId);
    if (path.subCategoryId) params.set("sub_category_id", path.subCategoryId);
    if (path.childCategoryId) params.set("child_category_id", path.childCategoryId);

    return `/shop?${params.toString()}`;
  };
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
                <span></span>
                <span></span>
                <span></span>
              </div>

              <div className="search-wrapper" style={{ position: "relative" }}>
                <form
                  action="/search"
                  className="searchfrom"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const query = e.target.elements.searchInput.value.trim();
                    if (query) {
                      const prevSearches =
                        JSON.parse(localStorage.getItem("recentSearches")) || [];
                      const updatedSearches = [
                        query,
                        ...prevSearches.filter((q) => q !== query),
                      ].slice(0, 5);
                      localStorage.setItem(
                        "recentSearches",
                        JSON.stringify(updatedSearches)
                      );
                      navigate(`/shop?search=${encodeURIComponent(query)}`);
                      setShowPopup(false);
                    }
                  }}
                >
                  <div className="search-input-wrapper" style={{ position: "relative" }}>
                    <div className="searchinput" style={{ position: "relative" }}>
                      <input
                        id="filter_users"
                        name="searchInput"
                        type="text"
                        placeholder="Search for products..."
                        onFocus={handleSearchFocus}
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                      />

                      {/* Clear Button */}
                      {searchValue && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchValue("");
                            setShowPopup(false);
                          }}
                          className="clear-btn"
                          style={{
                            position: "absolute",
                            right: "8px",
                            top: "50%",
                            transform: "translateY(-50%)",
                            background: "transparent",
                            border: "none",
                            cursor: "pointer",
                            fontSize: "20px",
                            color: "#b60000ff",
                            fontWeight:"bold"
                          }}
                        >
                          ×
                        </button>
                      )}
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
                    onClose={() => setShowPopup(false)}
                  />
                )}
              </div>

              <div className="translate-toggle" onClick={toggleLanguage}>
                <span className="icon"><CiGlobe /></span>
                <span className="lang-label">
                  {currentLang === "en" ? "العربية" : "English"}
                </span>
              </div>

              <nav className="menu">
                <ul>
                  <li
                    onClick={() => {
                      if (user) {
                        navigate("/dashboard");
                      } else {
                        setShowLoginPopup(true);
                      }
                    }}
                    style={{ cursor: "pointer" }}
                  >
                    {user ? `Hala Customer` : "Login"}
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
                  {cartCount > 0 && (
                    <span className="cart-badge">{cartCount}</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ✅ Mobile Header */}
          <div className="mobileheader_top">
            <div className="logodiv">
              <div className="logo" onClick={handleLogoClick}>
                <img src={logo} alt="StockYard Logo" />
              </div>
            </div>

            <div className="headermobile-right flex align-center">
              <div className="toggle" onClick={toggleSidebar}>
                <span></span>
                <span></span>
                <span></span>
              </div>

              <Link to="/">
                <div className="headerlogo">
                  <img src={logo} alt="" />
                </div>
              </Link>

              <nav className="menu">
                <ul>
                  <li>
                    <Link to="/">Home</Link>
                  </li>
                  <Link to="/aboutus">About</Link>
                  <Link to="/contactus">Contact</Link>
                  <li onClick={toggleLoginPopup} style={{ cursor: "pointer" }}>
                    {user?.full_name
                      ? `Hi, ${user.full_name.split(" ")[0]}`
                      : "Login"}
                  </li>
                  <div className="header-wishlist" onClick={handleWishlistClick}>
                    <FaHeart className="wishlisticon" />
                    {wishlist.length > 0 && (
                      <span className="wishlist-badge">{wishlist.length}</span>
                    )}
                  </div>
                </ul>
              </nav>

              <div className="translate-toggle" onClick={toggleLanguage}>
                <span className="icon"><CiGlobe /></span>
                <span className="lang-label">
                  {currentLang === "en" ? "العربية" : "English"}
                </span>
              </div>

              <div className="cart" onClick={handlenavigate}>
                <div className="cart-icon-wrapper">
                  <IoMdCart className="carticon" />
                  {cartCount > 0 && (
                    <span className="cart-badge">{cartCount}</span>
                  )}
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
          <li>
            <FaHome className="sidebar-icon" />
            <Link to="/" onClick={toggleSidebar}>
              Home
            </Link>
          </li>
          <li onClick={() => navigate("/shop?per_page=12")}>
            <FaThLarge className="sidebar-icon" />
            <span>All Categories</span>
          </li>
          <li>
            <FaTags className="sidebar-icon" />
            <Link to="/brands" onClick={toggleSidebar}>
              Explore All Brands
            </Link>
          </li>

          {categories.length > 0 && (
            <div className="sidebar-categories">
              {categories
                .filter((cat) => cat.image_url)
                .map((cat) => (
                  <Link
                    key={cat.id}
                    to={generateUrlFromPath({ categoryId: cat.id })}
                    onClick={toggleSidebar}
                    className="sidebar-category-item"
                  >
                    <img
                      src={cat.image_url}
                      alt={cat.title}
                      className="sidebar-category-img"
                    />
                    <span className="sidebar-category-label">{cat.title}</span>
                  </Link>
                ))}
            </div>
          )}


        </ul>
      </div>

      {showLoginPopup && (
        <LoginModal
          onClose={() => setShowLoginPopup(false)}
          onLoginSuccess={(user) => {
            localStorage.setItem("user", JSON.stringify(user));
            setUser(user);
          }}
        />
      )}
    </div>
  );
};

export default Header;
