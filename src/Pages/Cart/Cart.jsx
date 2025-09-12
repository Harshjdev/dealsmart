import Breadcrumb from "../../Components/BreadCrumb/BreadCrumb";
import CardSlider from "../../Components/CardSlider/CardSlider";
import ProductCard from "../../Components/ProductCard/ProductCard";
import PriceBreakdownPopup from "../../Components/PriceBreakdownPopup/PriceBreakdownPopup"
import { useCart } from "../../Context/CartContext";
import { useEffect, useState, useContext } from "react";
import {
    cordsCategory,
    mostUsedTags,
    getheadline,
    getSimilarProducts
} from "../../store/Services/AllApi";
import "./Cart.css";
import { useNavigate } from "react-router-dom";
import { AiOutlineInfoCircle } from "react-icons/ai";
import LoginModal from "../../Components/Login/LoginModal";
import { UserContext } from "../../Context/UserContext";

const Cart = () => {
    const {
        user,
        isLoginModalOpen,
        setIsLoginModalOpen,
        pendingCheckout,
        setPendingCheckout
    } = useContext(UserContext);

    const {
        cartItems,
        subtotal,
        gstAmount,
        discount,
        setDiscount,
        promoCode,
        setPromoCode,
        error,
        setError,
        cartCount,
        updateQuantity,
        removeFromCart
    } = useCart();

    const [categoryData, setCategoryData] = useState([]);
    const [tagsData, setTagsData] = useState([]);
    const [headline, setHeadline] = useState("");
    const [similarProducts, setSimilarProducts] = useState([]);
    const [breakdownVisibility, setBreakdownVisibility] = useState({});
    const [expandedTitles, setExpandedTitles] = useState({});
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    const navigate = useNavigate();

    // Redirect to checkout if user logs in with pending checkout
    useEffect(() => {
        if (user && pendingCheckout?.type === "cart") {
            setIsLoginModalOpen(false);
            setPendingCheckout(null);
            navigate("/checkout");
        }
    }, [user, pendingCheckout, navigate]);

    // Check localStorage login
    useEffect(() => {
        setIsLoggedIn(!!localStorage.getItem("user"));
    }, []);

    const handleNavtoDetail = (product) => {
        navigate(`/product-details?product_id=${product.id}`);
    };

    const getShortTitle = (title) => {
        if (!title) return ""; // handle undefined/null
        const words = title.split(" ");
        if (words.length <= 9) return title;
        return words.slice(0, 9).join(" ") + "...";
    };


    const handleCheckout = () => {
        if (!user) {
            setIsLoginModalOpen(true);
            setPendingCheckout({ type: "cart" });
            return;
        }
        if (!cartItems.length) return;
        navigate("/checkout");
    };

    const handleApplyPromo = async () => {
        if (!user) {
            setIsLoginModalOpen(true);
            return;
        }

        try {
            const res = await fetch("https://cords.tranktechnologies.com/api/validate-coupon", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    code: promoCode,
                    cart_total: subtotal,
                }),
            });
            const result = await res.json();
            if (result.status) {
                const discountAmount =
                    result.data.discount_type === "fixed"
                        ? result.data.discount_value
                        : (subtotal * result.data.discount_value) / 100;
                setDiscount(discountAmount);
                setError(null);
            } else {
                setDiscount(0);
                setError(result.message || "Invalid coupon.");
            }
        } catch {
            setDiscount(0);
            setError("Something went wrong.");
        }
    };

    // Reset discount and promo when cart changes
    useEffect(() => {
        setDiscount(0);
        setPromoCode("");
        setError(null);
    }, [cartItems]);

    // Fetch similar products
    useEffect(() => {
        if (cartItems.length > 0) {
            getSimilarProducts({ product_id: cartItems[0].id })
                .then((res) => setSimilarProducts(res?.data?.data || []))
                .catch(console.error);
        }
    }, [cartItems]);

    // Fetch categories, headline, and tags
    useEffect(() => {
        cordsCategory({ body: {} }).then(setCategoryData).catch(console.error);
        getheadline({ body: {} }).then(setHeadline).catch(console.error);
        mostUsedTags({ body: {} }).then(setTagsData).catch(console.error);
    }, []);

    const total = subtotal + gstAmount;
    const discountedTotal = total - discount;

    return (
        <div>
            <div className="cart-layout">
                <div className="cart-left">
                    <div className="cart-box">
                        <h2 className="cart-title">
                            My Cart {cartCount > 0 && <span>{cartCount}</span>}
                        </h2>

                        {cartItems.length ? cartItems.map((item) => {
                            const itemSubtotal = item.final_price * item.quantity;
                            const itemGst = itemSubtotal * 0.18;
                            const itemTotal = itemSubtotal + itemGst;

                            const isBreakdownVisible = breakdownVisibility[item.id] || false;
                            const isTitleExpanded = expandedTitles[item.id] || false;

                            const toggleBreakdown = () => {
                                setBreakdownVisibility(prev => ({ ...prev, [item.id]: !prev[item.id] }));
                            };

                            return (
                                <div className="cart-item" key={item.id}>
                                    <img
                                        src={item.feature_image_url}
                                        alt={item.title}
                                        onClick={() => handleNavtoDetail(item)}
                                    />
                                    <div className="item-details">
                                        <div className="item-details-div">
                                            <div className="item-title-row">
                                                <h3>
                                                    {isTitleExpanded ? item.title : getShortTitle(item.title)}
                                                    {item.title && item.title.split(" ").length > 9 && (
                                                        <span
                                                            onClick={() => setExpandedTitles(prev => ({ ...prev, [item.id]: !prev[item.id] }))}
                                                            style={{ color: "#007bff", cursor: "pointer", marginLeft: "2px", fontSize: "14px", display: "inline-block" }}
                                                        >
                                                            {isTitleExpanded ? "Read less" : "Read more"}
                                                        </span>
                                                    )}

                                                </h3>
                                            </div>
                                            <AiOutlineInfoCircle
                                                style={{ marginLeft: "8px", cursor: "pointer", color: "#555", position: "absolute", right: "0px" }}
                                                size={18}
                                                onClick={toggleBreakdown}
                                            />
                                        </div>

                                        {item.selectedVariantInfo && (
                                            <div className="cart-item-variants">
                                                {Object.entries(item.selectedVariantInfo).map(([name, value]) => (
                                                    <p key={name} className="variant-detail">
                                                        <strong>{name}:</strong> {value}
                                                    </p>
                                                ))}
                                            </div>
                                        )}

                                        <div className="pricediv">
                                            <p className="original-price">{item.price}</p>
                                            <p className="item-price">AED {item.final_price}</p>
                                            <span className="discount"> {item.discount}% Off</span>
                                        </div>

                                        {isBreakdownVisible && (
                                            <PriceBreakdownPopup
                                                subtotal={itemSubtotal}
                                                gstAmount={itemGst}
                                                total={itemTotal}
                                                onClose={() => setBreakdownVisibility(prev => ({ ...prev, [item.id]: false }))}
                                            />
                                        )}

                                        <div className="quantity-wrapper">
                                            <div className="qty-control">
                                                <button onClick={() => updateQuantity(item.id, -1)}>-</button>
                                                <input type="text" value={item.quantity} readOnly />
                                                <button onClick={() => updateQuantity(item.id, 1)}>+</button>
                                            </div>
                                            <button className="removecart-btn" onClick={() => removeFromCart(item.id)}>
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        }) : (
                            <div className="empty-cart">
                                <h2 className="empty-title">Your Cart is Empty!</h2>
                                <p className="empty-message">Must add items to the cart before proceeding to checkout.</p>
                                <button className="shop-btn" onClick={() => navigate("/")}>CONTINUE TO SHOP</button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="cart-right">
                    <h3>Payment Summary</h3>
                    <p>Your cart contains {cartItems.length} {cartItems.length === 1 ? "product" : "products"}</p>
                    <div className="summary-prices">
                        <div><span>Subtotal</span><span>AED{subtotal.toFixed(2)}</span></div>
                        <div><span>GST</span><span>AED{gstAmount.toFixed(2)}</span></div>
                        <div><span>Shipping</span><span>Free</span></div>
                        <div className="total" style={{ display: "flex", justifyContent: "space-between" }}>
                            <span>Total</span>
                            <span>AED{discountedTotal.toFixed(2)}</span>
                        </div>
                        {discount > 0 && (
                            <div style={{ fontSize: "0.85rem", color: "green", marginTop: "4px" }}>
                                Discount applied: - AED{discount.toFixed(2)}
                            </div>
                        )}
                    </div>

                    <div className="promo-code">
                        <input
                            type="text"
                            placeholder="Enter Promo Code"
                            value={promoCode}
                            onChange={(e) => setPromoCode(e.target.value)}
                        />
                        <button onClick={handleApplyPromo}>Apply</button>
                    </div>
                    {error && <p style={{ color: "red", fontSize: "0.9rem" }}>{error}</p>}

                    <button className="checkout-btn" onClick={handleCheckout}>Proceed to Checkout</button>
                </div>
            </div>

            {cartItems.length > 0 && similarProducts.length > 0 && (
                <>
                    <h1 className="similarhead">Similar Products</h1>
                    <CardSlider
                        items={similarProducts}
                        slidesToShow={5}
                        renderItem={(item) => <ProductCard product={item} />}
                    />
                </>
            )}

            {isLoginModalOpen && (
                <LoginModal
                    isModalOpen={isLoginModalOpen}
                    setIsModalOpen={setIsLoginModalOpen}
                    onClose={() => setIsLoginModalOpen(false)} // Add this prop
                />
            )}
        </div>
    );
};

export default Cart;
