import {
    FaHeart,
    FaArrowDown,
    FaChevronLeft,
    FaChevronRight,
} from "react-icons/fa";
import "./ProductCard.css";
import { useWishlist } from "../../Context/WishListContext";
import { useCart } from "../../Context/CartContext";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

const ProductCard = ({
    product,
    isBrand = false,
    showIcons = true,
    isWishlistPage = false,
}) => {
    const { wishlist, toggleWishlist } = useWishlist();
    const { addToCart } = useCart();
    const navigate = useNavigate();

    const {
        id,
        feature_image_url,
        gallery_images = [],
        brand_name,
        title,
        final_price,
        price,
        discount,
        vendor_id,
        product_type,
        image_url, // 👈 available for brands
    } = product;

    const isVariableProduct = product_type === "Variable product";

    // ✅ Use brand image_url when it's a brand card
    const allImages = isBrand
        ? [image_url].filter(Boolean)
        : [feature_image_url, ...gallery_images].filter(Boolean);

    const [currentImageIndex, setCurrentImageIndex] = useState(
        isBrand ? 0 : 1
    );
    const [isTransitioning, setIsTransitioning] = useState(false);

    // ✅ Only extend images for product slider
    const extendedImages = isBrand
        ? allImages
        : [allImages[allImages.length - 1], ...allImages, allImages[0]];

    // ✅ Reset on product change
    useEffect(() => {
        setCurrentImageIndex(isBrand ? 0 : 1);
    }, [id, isBrand]);

    const handleTransitionEnd = () => {
        setIsTransitioning(false);
        if (!isBrand) {
            if (currentImageIndex === 0) {
                setCurrentImageIndex(allImages.length);
            } else if (currentImageIndex === allImages.length + 1) {
                setCurrentImageIndex(1);
            }
        }
    };

    const goToPreviousImage = (e) => {
        e.stopPropagation();
        if (isTransitioning || isBrand) return;
        setIsTransitioning(true);
        setCurrentImageIndex((prev) => prev - 1);
    };

    const goToNextImage = (e) => {
        e.stopPropagation();
        if (isTransitioning || isBrand) return;
        setIsTransitioning(true);
        setCurrentImageIndex((prev) => prev + 1);
    };

    const isInWishlist = wishlist.some((item) => item.id === id);
    const handleWishlist = (e) => {
        e.stopPropagation();
        toggleWishlist(product);
        if (!isInWishlist) {
            toast.success("Added to wishlist ❤️");
        } else {
            toast.info("Removed from wishlist ❤️");
        }
    };

    const handleAddToCartClick = (e) => {
        e.stopPropagation();
        const productForCart = {
            id,
            title,
            feature_image_url,
            final_price,
            price,
            discount,
            vendor_id,
        };
        addToCart(productForCart);
        toast.success("Added to cart!");
    };

    const handleBuyNowClick = (e) => {
        e.stopPropagation();
        handleAddToCartClick(e);
        navigate("/checkout");
    };

    const handleNavtoDetail = () => {
        if (isBrand) {
            navigate(`/brand/${product.slug}`); // 👈 brand detail page
        } else if (id && vendor_id) {
            navigate(
                `/product-details?product_id=${id}&vendor_id=${vendor_id}`
            );
        } else {
            toast.error("Product details missing!");
        }
    };

    const truncateText = (text, wordLimit) => {
        if (!text) return "";
        const words = text.split(" ");
        if (words.length <= wordLimit) return text;
        return words.slice(0, wordLimit).join(" ") + " ...";
    };

    return (
        <div className="product-card" onClick={handleNavtoDetail}>
            <div className="product-image-container">
                <div
                    className="product-image-slider"
                    style={{
                        transform: `translateX(-${currentImageIndex * 100
                            }%)`,
                        transition: isTransitioning
                            ? "transform 0.5s ease-in-out"
                            : "none",
                    }}
                    onTransitionEnd={handleTransitionEnd}
                >
                    {extendedImages.map((img, index) => (
                        <img
                            key={index}
                            src={img}
                            alt={title || brand_name}
                            className="product-image"
                        />
                    ))}
                </div>

                {!isBrand && discount > 0 && (
                    <div className="discount-badge">
                        {discount}% <FaArrowDown />
                    </div>
                )}

                {!isBrand && allImages.length > 1 && (
                    <>
                        <button
                            className="slider-arrow left"
                            onClick={goToPreviousImage}
                        >
                            <FaChevronLeft />
                        </button>
                        <button
                            className="slider-arrow right"
                            onClick={goToNextImage}
                        >
                            <FaChevronRight />
                        </button>
                    </>
                )}

                {!isBrand && (
                    <button
                        className={`wishlist-button ${isInWishlist ? "active" : ""
                            }`}
                        onClick={handleWishlist}
                    >
                        <FaHeart />
                    </button>
                )}
            </div>

            <div className="product-info">
                <p className="product-brand">{brand_name}</p>
                <h3 className="cardp-title">
                    {truncateText(title || product.title, 6)}
                </h3>

                {!isBrand && (
                    <div className="product-price">
                        <span className="current-price">
                            AED {final_price?.toFixed(2)}
                        </span>
                        {price && (
                            <span className="original-price">
                                AED {price?.toFixed(2)}
                            </span>
                        )}
                    </div>
                )}
            </div>

            {!isBrand && (
                <div className="product-actions">
                    <button
                        className="buy-now-btn"
                        onClick={handleBuyNowClick}
                    >
                        Buy Now
                    </button>
                    <button
                        className="add-to-cart-btn"
                        onClick={handleAddToCartClick}
                    >
                        Add to Cart
                    </button>
                </div>
            )}
        </div>
    );
};

export default ProductCard;
