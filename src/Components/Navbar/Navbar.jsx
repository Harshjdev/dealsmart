// import { Link } from "react-router-dom";
// import "./Navbar.css";
// import { useState, useEffect, useRef } from "react";

// const Navbar = ({ categories }) => {
//     const [activeCategory, setActiveCategory] = useState(null);
//     const [menuOpen, setMenuOpen] = useState(false);
//     const dropdownRef = useRef(null);

//     // Set first category on load
//     useEffect(() => {
//         if (categories && categories.length > 0) {
//             setActiveCategory(categories[0]);
//             setMenuOpen(true); // open menu by default
//         }
//     }, [categories]);

//     // Close menu when clicking outside
//     useEffect(() => {
//         const handleClickOutside = (event) => {
//             if (
//                 dropdownRef.current &&
//                 !dropdownRef.current.contains(event.target)
//             ) {
//                 setMenuOpen(false);
//                 setActiveCategory(null);
//             }
//         };
//         document.addEventListener("mousedown", handleClickOutside);
//         return () => {
//             document.removeEventListener("mousedown", handleClickOutside);
//         };
//     }, []);

//     return (
//         <nav className="navbar">
//             <ul className="nav-list">
//                 <li className="nav-item">
//                     <Link to="/">Home</Link>
//                 </li>
//                 <li className="nav-item">
//                     <Link to="/shop">Shop</Link>
//                 </li>

//                 <li
//                     className="nav-item dropdown"
//                     ref={dropdownRef}
//                     onMouseEnter={() => {
//                         setMenuOpen(true);
//                         if (!activeCategory && categories.length > 0) {
//                             setActiveCategory(categories[0]); // show first category's subcategories
//                         }
//                     }}
//                     onMouseLeave={() => {
//                         setMenuOpen(false);
//                         // Remove this line: setActiveCategory(null);
//                     }}
//                 >
//                     <span className="dropdown-toggle">
//                         Categories ▾
//                     </span>

//                     {menuOpen && (
//                         <div className="mega-wrapper">
//                             <ul className="categories-list">
//                                 {categories.map((cat) => (
//                                     <li
//                                         key={cat.id}
//                                         className={activeCategory?.id === cat.id ? "catlistactive" : "catlist"}
//                                         onMouseEnter={() => setActiveCategory(cat)}
//                                     >
//                                         <Link to={`/shop?category_id=${cat.id}`}>
//                                             {cat.title}
//                                         </Link>
//                                     </li>
//                                 ))}
//                             </ul>

//                             {activeCategory && (
//                                 <div className="mega-menu">
//                                     {activeCategory.subcategories?.map((sub) => (
//                                         <div key={sub.id} className="mega-column">
//                                             <h4>
//                                                 <Link
//                                                     to={`/shop?category_id=${activeCategory.id}&sub_category_id=${sub.id}`}
//                                                 >
//                                                     {sub.title}
//                                                 </Link>
//                                             </h4>
//                                             <ul>
//                                                 {sub.subcategories?.map((child) => (
//                                                     <li key={child.id}>
//                                                         <Link
//                                                             to={`/shop?category_id=${activeCategory.id}&sub_category_id=${sub.id}&child_category_id=${child.id}`}
//                                                         >
//                                                             {child.title}
//                                                         </Link>
//                                                     </li>
//                                                 ))}
//                                             </ul>
//                                         </div>
//                                     ))}
//                                 </div>
//                             )}
//                         </div>
//                     )}
//                 </li>


//                 <li className="nav-item">
//                     <Link to="/dealsday">Deals of the Day</Link>
//                 </li>
//                 <li className="nav-item">
//                     <li><a href="#weekly-offer">Weekly Offer</a></li>
//                 </li>
//                 <li className="nav-item">
//                     <Link to="/brands">Brands</Link>
//                 </li>
//                 <li className="nav-item">
//                     <Link to="/accessories">Accessories</Link>
//                 </li>
//                 <li className="nav-item">
//                     <Link to="/buyagain">Buy Again</Link>
//                 </li>
//                 <li className="nav-item">
//                     <Link to="/smartdeals">Smart Deals</Link>
//                 </li>
//                 <li className="nav-item">
//                     <Link to="/aboutus">About Us</Link>
//                 </li>
//                 <li className="nav-item">
//                     <Link to="/contactus">Contact Us</Link>
//                 </li>
//             </ul>
//         </nav>
//     );
// };

// export default Navbar;
import { Link, useLocation } from "react-router-dom";
import "./Navbar.css";
import { useState, useEffect } from "react";

const Navbar = ({ categories }) => {
    const [activeCategory, setActiveCategory] = useState(null);
    const location = useLocation();

    useEffect(() => {
        setActiveCategory(null);
    }, [location.pathname, location.search]);

    return (
        <nav className="navbar">
            <ul className="nav-list">
                <li className="nav-items">
                    <Link to="/shop">Shop</Link>
                </li>
                {categories.map((cat) => (
                    <li
                        key={cat.id}
                        className="nav-item"
                        onMouseEnter={() => setActiveCategory(cat)}
                        onMouseLeave={() => setActiveCategory(null)}
                    >
                        <Link to={`/shop?category_id=${cat.id}`} className="nav-link">
                            {cat.title}
                        </Link>

                        {activeCategory === cat && (
                            <div className="mega-menu">
                                {cat.subcategories && cat.subcategories.length > 0 ? (
                                    cat.subcategories.map((sub) => (
                                        <div key={sub.id} className="mega-column">
                                            <h4>
                                                <Link
                                                    to={`/shop?category_id=${cat.id}&sub_category_id=${sub.id}`}
                                                >
                                                    {sub.title}
                                                </Link>
                                            </h4>
                                            <ul>
                                                {sub.subcategories && sub.subcategories.length > 0 ? (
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
                                    <div className="no-data"></div>
                                )}
                            </div>
                        )}
                    </li>
                ))}
                <li className="nav-items">
                    <Link to="/smartdeals">Smart Deals</Link>
                </li>
            </ul>
        </nav>
    );
};

export default Navbar;
