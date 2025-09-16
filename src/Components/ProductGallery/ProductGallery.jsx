import React, { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useCart } from "../../Context/CartContext";
import { getSpecificationDetails, getProductReviews, getDeliveryDays } from "../../store/Services/AllApi";
import "./ProductGallery.css";
import "../../Pages/ProductDetails/ProductDetails.css";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import RequestQuoteModal from "../RequestQuoteModal/RequestQuoteModal";
import { FaBox, FaCreditCard, FaTags } from "react-icons/fa6";
import { GiShoppingBag } from "react-icons/gi";
import { HiNewspaper } from "react-icons/hi2";
import Tags from "../Tags/Tags";
import FullScreenLoader from "../FullScreenLoader/FullScreenLoader";
import { IoIosArrowUp } from "react-icons/io";
import { IoIosArrowDown } from "react-icons/io";
import { TiShoppingCart } from "react-icons/ti";
import { FaHeart } from "react-icons/fa";
import { FaLocationDot } from "react-icons/fa6";
import { useWishlist } from "../../Context/WishListContext";
import { UserContext } from "../../Context/UserContext";
import { useContext } from "react";
import { FaCoins } from "react-icons/fa6";

const buildVariantQuery = (productId, variantObj, vendorId = null) => {
    let query = `product_id=${productId}`;
    for (const [key, value] of Object.entries(variantObj)) {
        if (value) {
            query += `&search[${key}]=${encodeURIComponent(value)}`;
        }
    }
    if (vendorId) {
        query += `&vendor_id=${vendorId}`;
    }
    return query;
};

const ProductGallery = ({
    product,
    variantSummary: initialVariantSummary,
    requestToQuote,
    isModalOpen,
    openQuoteModal,
    setIsModalOpen,
    otherVendorDiscounts
}) => {
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const imageRef = useRef(null);
    const [loading, setLoading] = useState(false);
    const [isHovering, setIsHovering] = useState(false);
    const [lensPosition, setLensPosition] = useState({ x: 0, y: 0 });
    const [displayedProduct, setDisplayedProduct] = useState(product);
    const [hoveredImage, setHoveredImage] = useState(null);
    const [galleryImages, setGalleryImages] = useState([]);
    const [specifications, setSpecifications] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [averageRating, setAverageRating] = useState(0);
    const [totalReviews, setTotalReviews] = useState(0);
    const [selectedOptions, setSelectedOptions] = useState({});
    const [dynamicVariantSummary, setDynamicVariantSummary] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [pincode, setPincode] = useState("");
    const [bestCourier, setBestCourier] = useState(null);
    const [deliveryError, setDeliveryError] = useState("");
    const { wishlist, toggleWishlist } = useWishlist();
    const { user, setIsLoginModalOpen } = useContext(UserContext);
    const deliveryDays = 5; // static for now

    // Helper to get initial selected options from product.varientData
    const getInitialSelectedOptions = useCallback((productData) => {
        let initialOptions = {};
        if (productData?.varientData) {
            try {
                const parsedVariantData = JSON.parse(productData.varientData);
                for (const [code, value] of Object.entries(parsedVariantData)) {
                    initialOptions[code] = value;
                }
            } catch (error) {
                console.error("Error parsing product variant data:", error);
            }
        }
        return initialOptions;
    }, []);


    useEffect(() => {
        setDisplayedProduct(product);
        setHoveredImage(product?.feature_image_url || null);
        setGalleryImages(Array.isArray(product?.gallery_images) ? product.gallery_images : []);

        const initialOptions = getInitialSelectedOptions(product);
        setSelectedOptions(initialOptions);
        setDynamicVariantSummary(null); // Reset dynamic summary

        // If there are initial options, try to fetch updated availability
        // This will update dynamicVariantSummary and displayedProduct
        if (Object.keys(initialOptions).length > 0) {
            fetchUpdatedAvailability(initialOptions);
        } else if (initialVariantSummary && initialVariantSummary.length > 0) {
            // If no initial options but there's a variant summary,
            // ensure the dynamic summary is initialized with initial one
            // to correctly calculate `isVariantSelectionComplete`
            setDynamicVariantSummary(initialVariantSummary);
        }

    }, [product, getInitialSelectedOptions, initialVariantSummary]); // Add initialVariantSummary to dependencies

    useEffect(() => {
        if (!displayedProduct) return;
        const fetchDetails = async () => {
            try {
                const specPromise = getSpecificationDetails({
                    category_id: displayedProduct.category_id,
                    sub_category_id: displayedProduct.sub_category_id,
                    brand_id: displayedProduct.brand_id,
                    product_id: displayedProduct.id,
                });
                const reviewPromise = getProductReviews({ product_id: displayedProduct.id });

                const [specResponse, reviewData] = await Promise.all([specPromise, reviewPromise]);

                if (specResponse.status && Array.isArray(specResponse.data)) {
                    setSpecifications(specResponse.data);
                }
                if (reviewData.status && Array.isArray(reviewData.reviews)) {
                    setReviews(reviewData.reviews);
                    setAverageRating(reviewData.average_rating);
                    setTotalReviews(reviewData.total_reviews);
                }
            } catch (err) {
                console.error("Failed to fetch product details:", err);
            }
        };
        fetchDetails();
    }, [displayedProduct]);

    const fetchUpdatedAvailability = useCallback(async (currentSelection) => {
        if (Object.keys(currentSelection).length === 0) {
            setDynamicVariantSummary(null); // Reset if no options are selected
            setDisplayedProduct(product); // Go back to original product
            setHoveredImage(product?.feature_image_url || null);
            setGalleryImages(Array.isArray(product?.gallery_images) ? product.gallery_images : []);
            return;
        }

        const queryString = buildVariantQuery(product.id, currentSelection, product.vendor_id);
        const apiUrl = `https://backend.thedealsmart.ae/api/product-details?${queryString}`;

        setLoading(true);
        try {
            const res = await fetch(apiUrl);
            const data = await res.json();

            if (data.status && data.variant_summary && Array.isArray(data.data)) {
                setDynamicVariantSummary(data.variant_summary);

                if (data.data.length > 0) {
                    const newProductData = data.data[0];
                    setDisplayedProduct(newProductData);
                    setHoveredImage(newProductData.feature_image_url || null);
                    setGalleryImages(Array.isArray(newProductData.gallery_images) ? newProductData.gallery_images : []);
                } else {
                    // If no product data is returned but summary is valid,
                    // it means the combination exists but might be out of stock or have issues.
                    // For now, we'll keep the current displayed product but update summary.
                    toast.warn("Variant combination found, but product details might be outdated.");
                }
            } else {
                // If variant_summary is not valid or status is false,
                // it implies the combination is not valid or doesn't exist.
                toast.error("Could not find matching combinations or variant data.");
                // Optionally reset displayed product or options here if the selection is invalid
            }
        } catch (error) {
            toast.error("An error occurred while fetching variant options.");
        } finally {
            setLoading(false);
        }
    }, [product]);

    const handleOptionSelect = (code, value) => {
        let newSelection = { ...selectedOptions };
        const isDeselecting = newSelection[code] === value;

        // Find the color variant code dynamically
        const summaryToExamine = dynamicVariantSummary || initialVariantSummary;
        const colorVariant = summaryToExamine.find(v => v.name.toLowerCase() === 'color');
        const colorCode = colorVariant ? colorVariant.code : null;

        if (code === colorCode) {
            if (isDeselecting) {
                newSelection = {}; // Deselecting color clears all
            } else {
                newSelection = { [code]: value }; // Selecting new color clears others
            }
        } else {
            // For other variants, toggle selection
            if (isDeselecting) {
                delete newSelection[code];
            } else {
                newSelection[code] = value;
            }
        }

        setSelectedOptions(newSelection);
        fetchUpdatedAvailability(newSelection);
    };

    // Check if the product is already in wishlist
    const isInWishlist = wishlist.some((item) => item.id === product.id);

    // Handle wishlist toggle
    const handleWishlist = (e) => {
        e.stopPropagation(); // prevent card click

        toggleWishlist(product); // add/remove from wishlist

        if (!isInWishlist) {
            toast.success("Added to wishlist ❤️");
        } else {
            toast.info("Removed from wishlist ❤️");
        }
    };

    const handleBuyNow = (e) => {
        e?.stopPropagation(); // in case it's triggered from a click

        if (!user) {
            setIsLoginModalOpen(true); // open modal at page level
            toast.info("Please log in to proceed with checkout");
            return;
        }

        const summaryToUse = dynamicVariantSummary || initialVariantSummary || [];
        const missingOptions = summaryToUse
            .filter(summary => selectedOptions[summary.code] === undefined);

        if (missingOptions.length > 0) {
            toast.error(`Please select all options: ${missingOptions.map(m => m.name).join(', ')}`);
            return;
        }

        const buyNowProduct = { ...displayedProduct, quantity };
        navigate("/checkout", { state: { buyNowProduct } });
    };


    const handleAddToCart = (e) => {
        e.stopPropagation();
        const summaryToUse = dynamicVariantSummary || initialVariantSummary || [];

        // Determine if all required variants for the current product are selected
        const missingOptions = summaryToUse
            .filter(summary => selectedOptions[summary.code] === undefined);

        if (missingOptions.length > 0) {
            toast.error(`Please select all options: ${missingOptions.map(m => m.name).join(', ')}`);
            return;
        }

        // If all options are selected, proceed to build productForCart
        const selectedVariantInfo = {};
        for (const [code, value] of Object.entries(selectedOptions)) {
            const variantDetail = summaryToUse.find(summary => summary.code === code);
            if (variantDetail) {
                selectedVariantInfo[variantDetail.name] = value;
            }
        }

        const productForCart = {
            ...displayedProduct,
            quantity: quantity || 1,
            selectedVariantInfo
        };

        addToCart(productForCart);
        toast.success(`${displayedProduct.title?.slice(0, 40) || "Product"} added to cart!`);
    };


    const sliderRef = useRef(null);
    const scrollUp = () => {
        if (sliderRef.current) {
            sliderRef.current.scrollBy({ top: -100, behavior: "smooth" });
        }
    };

    const scrollDown = () => {
        if (sliderRef.current) {
            sliderRef.current.scrollBy({ top: 100, behavior: "smooth" });
        }
    };

    const checkDelivery = async () => {
        if (!pincode) {
            setDeliveryError("Please enter a valid pincode.");
            return;
        }
        setDeliveryError("");
        setBestCourier(null);
        try {
            const data = await getDeliveryDays({
                delivery_postcode: pincode,
                weight: displayedProduct.weight,
            });
            if (data.status && data.best_courier) {
                setBestCourier(data.best_courier);
            } else {
                setDeliveryError("Delivery not available for this pincode.");
            }
        } catch (error) {
            setDeliveryError("Something went wrong. Try again.");
        }
    };

    const handleMouseMove = (e) => {
        if (!imageRef.current) return;

        const bounds = imageRef.current.getBoundingClientRect();
        const x = e.clientX - bounds.left;
        const y = e.clientY - bounds.top;

        // Define lens size
        const lensWidth = 100;
        const lensHeight = 200;
        const halfLensWidth = lensWidth / 2;
        const halfLensHeight = lensHeight / 2;

        // Extra boundary from left (in px)
        const leftBuffer = 50;

        // Clamp lens position
        const clampedX = Math.max(halfLensWidth + leftBuffer, Math.min(x, bounds.width - halfLensWidth));
        const clampedY = Math.max(halfLensHeight, Math.min(y, bounds.height - halfLensHeight));

        setLensPosition({ x: clampedX, y: clampedY });
    };

    if (!product) {
        return <FullScreenLoader />;
    }

    const summaryToRender = dynamicVariantSummary || initialVariantSummary;

    // This is the check to enable/disable the cart buttons.
    // It should now correctly reflect if all options for the *currently displayed* product are selected.
    const isVariantSelectionComplete = summaryToRender && summaryToRender.every(variant => selectedOptions[variant.code] !== undefined);


    // Find the long description from the specifications
    const longDescription = specifications.find(spec => spec.column_name === "Long Description" && spec.title_code && spec.title_code.trim().toLowerCase() !== "n/a")?.title_code;


    return (
        <div className="product-detail-parent">
            {loading && <FullScreenLoader />}
            <div className="image-wrap">
                <div className="gallery-section">
                    <div className="thumbnail-section">
                        {galleryImages.length >= 6 && (
                            <button className="arrow-button up" onClick={scrollUp}>
                                <IoIosArrowUp />
                            </button>
                        )}

                        <div className="thumbnail-slider" ref={sliderRef}>
                            {galleryImages.map((img, i) => (
                                <div
                                    key={img || i}
                                    className="thumbnail-box"
                                    onMouseEnter={() => setHoveredImage(img)}
                                >
                                    <img src={img} alt={`Thumb ${i}`} className="thumbnail-image" />
                                </div>
                            ))}
                        </div>

                        {galleryImages.length >= 6 && (
                            <button className="arrow-button down" onClick={scrollDown}>
                                <IoIosArrowDown />
                            </button>
                        )}
                    </div>
                    <div className="zoom-preview-wrapper">



                        {/* Image section */}
                        {/* Image section */}
                        <div
                            className="main-image-container"
                            onMouseMove={handleMouseMove}
                            onMouseEnter={() => setIsHovering(true)}
                            onMouseLeave={() => setIsHovering(false)}
                        >
                            <img
                                src={hoveredImage}
                                alt="Main Preview"
                                className="main-image"
                                ref={imageRef}
                            />
                            {isHovering && (
                                <div
                                    className="lens"
                                    style={{
                                        top: lensPosition.y - 80,
                                        left: lensPosition.x - 80,
                                    }}
                                >
                                    <p className="pluslens">+</p>
                                </div>
                            )}
                        </div>

                        {/* Heart section stays separate */}
                        <div className="favorite-section">
                            <button
                                className={`wishlist-button ${isInWishlist ? "active" : ""}`}
                                onClick={handleWishlist}
                            >
                                <FaHeart />
                            </button>
                        </div>


                        {isHovering && imageRef.current && (
                            <div className="zoom-box">
                                <div
                                    className="zoom-image"
                                    style={{
                                        backgroundImage: `url(${hoveredImage})`,
                                        backgroundPosition: `${(lensPosition.x / imageRef.current.offsetWidth) * 100}% ${(lensPosition.y / imageRef.current.offsetHeight) * 100}%`,
                                        backgroundSize: `${imageRef.current.offsetWidth * 1.5}px ${imageRef.current.offsetHeight * 1.5}px`,
                                    }}
                                ></div>
                            </div>
                        )}

                    </div>
                </div>
            </div>

            <div className="scrollable-content">
                <div className="product-info-scrollable">
                    <div className="product-info-container">


                        <div className="cart-section">
                            {requestToQuote === "No" ? (
                                <div className="cart-content">
                                    {/* Pricing & Quantity Section */}
                                    <div className="title-sec"><h1 className="product-title">{displayedProduct.title}</h1>
                                        <div className="cart-details">

                                            <h2 className="final-price">
                                                AED {displayedProduct.final_price}{" "}
                                            </h2>
                                            <p className="price">
                                                AED {displayedProduct.price}{" "}
                                            </p>
                                            <p className="mrp">
                                                <span className="discount">{displayedProduct.discount}% OFF</span>
                                            </p>

                                        </div>
                                        <p className="brand">
                                            {displayedProduct.brand_name}{" "}
                                        </p>
                                        <p className="location">

                                            Location-{displayedProduct.vendor_name} <FaLocationDot /></p>

                                        <p className="inclusive-price">
                                            AED {displayedProduct.final_price} (Incl. of all taxes)
                                        </p>
                                    </div>



                                    {/* Buttons Section */}
                                    <div className="cart-actions">
                                        <p className="final-pricecart">
                                            Price: AED <strong>  {displayedProduct.final_price}{" "}</strong>
                                        </p>
                                        {/* <div className="smartplan">
                                            <p className="gold-price">
                                                <FaCoins className="goldicon" />
                                                AED<strong>  {displayedProduct.gold_price}{" "}</strong>
                                            </p>
                                            <p className="plat-price">
                                                <FaCoins className="platicon" />
                                                AED<strong>  {displayedProduct.gold_price}{" "}</strong>
                                            </p>
                                        </div> */}

                                        {/* Delivery & Final Price */}
                                        <div className="product-summary">
                                            <p className="delivery-info">
                                                Estimated Delivery in <strong>Next Day</strong>
                                            </p>
                                        </div>
                                        <div className="quantity-section">
                                            <div className="quantity-controls">
                                                <button onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}>
                                                    -
                                                </button>
                                                <input type="text" value={quantity} readOnly />
                                                <button onClick={() => setQuantity((prev) => prev + 1)}>+</button>
                                            </div>
                                        </div>



                                        <div className="cartbtns">
                                            <button
                                                className="add-to-cart-btn"
                                                onClick={handleAddToCart}
                                                // Removed disabled attribute from here as validation is now handled inside handleAddToCart
                                                title={"Add to Cart"}
                                            >
                                                <TiShoppingCart />
                                                Add to Cart
                                            </button>
                                            <button
                                                className="buy-now-btn"
                                                onClick={handleBuyNow}
                                                // Removed disabled attribute from here as validation is now handled inside handleBuyNow
                                                title={"Buy Now"}
                                            >
                                                BUY NOW
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="cart-content">
                                    <p className="quotetxt">
                                        To receive a personalized quotation for this product please click on
                                        the <strong>"Request a Quote"</strong> button below.
                                    </p>

                                    {/* Quote Button in Separate Div */}
                                    <div className="cart-actions">
                                        <button className="add-to-cart-btn" onClick={openQuoteModal}>
                                            Request a Quote
                                        </button>
                                    </div>
                                    <RequestQuoteModal
                                        isOpen={isModalOpen}
                                        onClose={() => setIsModalOpen(false)}
                                    />
                                </div>
                            )}
                        </div>

                        <div className="variant-summary-section">
                            {/* We will ALWAYS map over the initial summary to ensure we have all values and images */}
                            {initialVariantSummary.map((variant) => {
                                // Find the corresponding variant in the LATEST summary to get the most up-to-date statuses
                                const dynamicVariant = (dynamicVariantSummary || initialVariantSummary).find(v => v.code === variant.code);

                                return (
                                    <div key={variant.code} className="variant-group">
                                        <label><strong>{variant.name}:</strong></label>
                                        <div className="variant-options">
                                            {variant.name === 'Color' ? (
                                                // Render color options
                                                variant.values.map((val) => {
                                                    // Check the status from the dynamic data, but use the image from the initial data
                                                    const currentStatusInfo = dynamicVariant?.values.find(v => v.value === val.value);
                                                    const isDisabled = currentStatusInfo ? currentStatusInfo.status === 'not available' : false;
                                                    const isActive = selectedOptions[variant.code] === val.value;

                                                    return (
                                                        <div
                                                            key={val.value}
                                                            className={`color-option ${isActive ? 'active' : ''} ${isDisabled ? 'disabled' : ''}`}
                                                            onClick={() => !isDisabled && handleOptionSelect(variant.code, val.value)}
                                                            title={isDisabled ? 'Not available with current selection' : val.value}
                                                        >
                                                            {/* This image URL now always comes from the original, complete list */}
                                                            <img src={val.feature_image_url} alt={val.value} className="color-option-image" />
                                                            <span className="color-option-name">{val.value}</span>
                                                        </div>
                                                    );
                                                })
                                            ) : (
                                                // Render button options
                                                variant.values.map((val) => {
                                                    const currentStatusInfo = dynamicVariant?.values.find(v => v.value === val.value);
                                                    const isDisabled = currentStatusInfo ? currentStatusInfo.status === 'not available' : false;
                                                    const isActive = selectedOptions[variant.code] === val.value;

                                                    return (
                                                        <button
                                                            key={val.value}
                                                            className={`variant-option-button ${isActive ? 'active' : ''} ${isDisabled ? 'disabled' : ''}`}
                                                            onClick={() => !isDisabled && handleOptionSelect(variant.code, val.value)}
                                                            disabled={isDisabled}
                                                            title={isDisabled ? 'Not available with current selection' : ''}
                                                        >
                                                            {val.value}
                                                        </button>
                                                    );
                                                })
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="specifications-container">
                            <h2 className="section-title"><HiNewspaper /> Specifications</h2>
                            {specifications?.filter(spec => spec.title_code && spec.title_code.trim().toLowerCase() !== "n/a" && spec.column_name !== "Long Description")?.length > 0 ? (
                                <table className="spec-table">
                                    <tbody>
                                        {specifications.filter(spec => spec.title_code && spec.title_code.trim().toLowerCase() !== "n/a" && spec.column_name !== "Long Description")
                                            .map((spec, index) => (<tr key={index}><th>{spec.column_name}</th><td>{spec.title_code}</td></tr>))}
                                    </tbody>
                                </table>
                            ) : (<p className="no-specs">No specifications available.</p>)}
                        </div>
                        {longDescription && (
                            <div className="long-description-section">
                                <h2 className="section-title">Product Description</h2>
                                <div
                                    className="long-description-text"
                                    dangerouslySetInnerHTML={{ __html: longDescription }}
                                />
                            </div>
                        )}

                        {/* <div className="reviews-section">
                            <h2 className="section-title">⭐ Reviews & Ratings</h2>
                            <div className="average-rating">
                                <span className="rating-score">{averageRating.toFixed(1)}</span>
                                <span className="stars">{"★".repeat(Math.round(averageRating))}{"☆".repeat(5 - Math.round(averageRating))}</span>
                                <span className="total-reviews">({totalReviews} reviews)</span>
                            </div>
                            <div className="review-list">
                                {reviews.length > 0 ? (
                                    reviews.map((review, index) => (
                                        <div className="review-item" key={index}>
                                            <div className="review-header">
                                                <span className="reviewer-name">{review.user_name}</span>
                                                <span className="review-stars">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span>
                                                <span className="review-date">{new Date(review.created_at).toLocaleDateDateString()}</span>
                                            </div>
                                            <strong className="review-title">{review.title}</strong>
                                            <p className="review-text">{review.comment}</p>
                                        </div>
                                    ))
                                ) : (<p>No reviews available.</p>)}
                            </div>
                        </div> */}

                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductGallery;