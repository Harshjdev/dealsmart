import { Link, useLocation } from "react-router-dom";
import "./Navbar.css";
import { useState, useEffect } from "react";
import { GiHamburgerMenu } from "react-icons/gi";
import { GiShoppingBag } from "react-icons/gi";
import { IoIosFlash } from "react-icons/io";
import { FaBox } from "react-icons/fa";



const Navbar = ({ categories }) => {
    const [showCategoryPanel, setShowCategoryPanel] = useState(false);
    const [openMegaCategory, setOpenMegaCategory] = useState(null);
    const location = useLocation();

    useEffect(() => {
        // Reset menus when route changes
        setShowCategoryPanel(false);
        setOpenMegaCategory(null);
    }, [location.pathname, location.search]);

    return (
        <nav className="navbar">
            <ul className="nav-list">
                {/* Shop All Categories */}
                <li
                    className="nav-item all-categories-entry"
                    onMouseEnter={() => setShowCategoryPanel(true)}
                    onMouseLeave={() => {
                        setShowCategoryPanel(false);
                        setOpenMegaCategory(null);
                    }}
                >
                    <Link to="/shop" className="nav-link">
                        <div className="shop-all-menu">
                            <GiHamburgerMenu />
                            Shop All Categories
                        </div>
                    </Link>

                    {showCategoryPanel && (
                        <div className="category-side-panel">
                            <ul>
                                {categories.map((cat) => (
                                    <li
                                        key={cat.id}
                                        className={`side-panel-item ${openMegaCategory?.id === cat.id ? "active" : ""
                                            }`}
                                        onMouseEnter={() => setOpenMegaCategory(cat)}
                                        onMouseLeave={() => setOpenMegaCategory(null)}
                                    >
                                        {/* Click navigates to category */}
                                        <Link
                                            to={`/shop?category_id=${cat.id}`}
                                            className="side-panel-btn"
                                        >
                                            {cat.title}
                                        </Link>

                                        {/* Mega-menu for category */}
                                        {openMegaCategory?.id === cat.id && (
                                            <div className="mega-menu category-detail-menu">
                                                <div className="mega-menu-content">
                                                    <div className="mega-column-wrapper">
                                                        {cat.subcategories?.length > 0 ? (
                                                            cat.subcategories.map((sub) => (
                                                                <div
                                                                    key={sub.id}
                                                                    className="mega-column"
                                                                >
                                                                    <h4>
                                                                        <Link
                                                                            to={`/shop?category_id=${cat.id}&sub_category_id=${sub.id}`}
                                                                        >
                                                                            {sub.title}
                                                                        </Link>
                                                                    </h4>
                                                                    <ul>
                                                                        {sub.subcategories?.length > 0 ? (
                                                                            sub.subcategories.map((child) => (
                                                                                <li key={child.id}>
                                                                                    <Link
                                                                                        to={`/shop?category_id=${cat.id}&sub_category_id=${sub.id}&child_category_id=${child.id}`}
                                                                                    >
                                                                                        {child.title}
                                                                                    </Link>
                                                                                </li>
                                                                            ))
                                                                        ) : (
                                                                            <li className="no-data"></li>
                                                                        )}
                                                                    </ul>
                                                                </div>
                                                            ))
                                                        ) : (
                                                            <div className="mega-column">
                                                                <div className="no-data">
                                                                    No subcategories
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </li>

                {/* Static Nav Links */}
                <li className="nav-items">
                    <div className="shop-all-menu">
                        <GiShoppingBag className="smarticon" />
                        <Link to="/smartdeals">Smart Deals</Link>
                    </div>
                </li>
                <li className="nav-items">
                    <Link to="/brands">Brands</Link>
                </li>
                <li className="nav-items">
                    <Link to="/newarrival">New Arrival</Link>
                </li>
                <li className="nav-items">
                    <Link to="/bestseller">Best Seller</Link>
                </li>
                <li className="nav-items">
                    <div className="shop-all-menu">
                        <IoIosFlash className="smarticon" />
                        <Link to="/supersaver">Super Saver</Link>
                    </div>
                </li>
                <li className="nav-items">
                    <div className="shop-all-menu">
                        <FaBox className="smarticon" />
                        <Link to="/openbox">Open Box Deals</Link>
                    </div>

                </li>
            </ul>
        </nav>
    );
};

export default Navbar;
