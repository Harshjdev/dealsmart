import { useWishlist } from "../../Context/WishListContext";
import ProductCard from "../../Components/ProductCard/ProductCard";
import "./Wishlist.css";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import heartImage from "../../assets/heart.png"

const Wishlist = () => {
    useEffect(() => {
        window.scroll(0, 0);
    }, []);
    const { wishlist } = useWishlist();
    const navigate = useNavigate();

    return (
        <div className="wishlist-page">
            {wishlist.length > 0 && (
                <h1 className="wishlist-title">My Wishlist</h1>
            )}

            {wishlist.length === 0 ? (
                <div className="empty-wishlist-container">
                    <div className="empty-wishlist-icon">
                        <img src={heartImage} alt="" />
                    </div>
                    <p className="empty-wishlist-message">
                        Your wishlist is Empty!
                    </p>
                    <p className="empty-wishlist-subtext">
                        Browse our amazing products and add your favorites here.
                    </p>
                    <button className="empty-wishlist-button" onClick={() => navigate("/shop")}>
                        Start Shopping
                    </button>
                </div>
            ) : (
                <div className="wishlist-grid">
                    {wishlist.map((item) => (
                        <ProductCard
                            key={item.id}
                            product={item}
                            isBrand={false}
                            showIcons={true}
                            isWishlistPage={true}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Wishlist;