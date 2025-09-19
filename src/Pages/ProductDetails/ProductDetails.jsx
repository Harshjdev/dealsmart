import React, { useState, useEffect, useContext } from "react";
import { useLocation, useSearchParams, useNavigate } from "react-router-dom";
import ProductGallery from "../../Components/ProductGallery/ProductGallery";
import CardSlider from "../../Components/CardSlider/CardSlider";
import ProductCard from "../../Components/ProductCard/ProductCard";
import FullScreenLoader from "../../Components/FullScreenLoader/FullScreenLoader";
import Breadcrumb from "../../Components/BreadCrumb/BreadCrumb";
import RequestQuoteModal from "../../Components/RequestQuoteModal/RequestQuoteModal";
import {
    getProductDetails,
    getSimilarProducts,
    getBreadcrumb,
    getProductReviews,
} from "../../store/Services/AllApi";
import { useCart } from "../../Context/CartContext";
import { UserContext } from "../../Context/UserContext";
import { useLoader } from "../../Context/LoaderContext";
import { getOtherVendorsDiscount } from "../../store/Services/AllApi";
import LoginModal from "../../Components/Login/LoginModal";

import "./ProductDetails.css";

const ProductDetails = () => {
    const location = useLocation();
    const { user, isLoginModalOpen, setIsLoginModalOpen } = useContext(UserContext);
    const [discountData, setDiscountData] = useState(null);
    const { loading, setLoading } = useLoader();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const productId = searchParams.get("product_id");
    const initialVendorId = searchParams.get("vendor_id");

    const [product, setProduct] = useState(null);
    const [variantList, setVariantList] = useState([]);
    const [variantSummary, setVariantSummary] = useState([]);
    const [similarProducts, setSimilarProducts] = useState([]);
    const [breadcrumbData, setBreadcrumbData] = useState([]);
    const [vendorId, setVendorId] = useState(initialVendorId);
    const [otherVendorDiscounts, setOtherVendorDiscounts] = useState([]);

    // --- Reviews ---
    const [reviews, setReviews] = useState([]);
    const [averageRating, setAverageRating] = useState(0);
    const [totalReviews, setTotalReviews] = useState(0);
    const [totalRatings, setTotalRatings] = useState(0);
    const [ratingBreakdown, setRatingBreakdown] = useState(null);

    const [requestToQuote, setRequestToQuote] = useState("No");
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Accordion state
    const [showAllReviews, setShowAllReviews] = useState(false);

    const handleVendorSelect = (newVendorId) => {
        setVendorId(newVendorId);
        const newSearchParams = new URLSearchParams(searchParams);
        newSearchParams.set("vendor_id", newVendorId);
        navigate(`${location.pathname}?${newSearchParams.toString()}`, {
            replace: true,
        });
    };
    useEffect(() => {
        if (!productId || !vendorId) return;

        setLoading(true);
        getOtherVendorsDiscount({ product_id: productId, vendor_id: vendorId })
            .then((res) => {
                setDiscountData(res);
                console.log(res, "discount");
            })
            .catch((err) => {
                console.error("Error fetching discount:", err);
            })
            .finally(() => setLoading(false));
    }, [productId, vendorId]);

    useEffect(() => {
        const fetchBreadcrumb = async () => {
            const params = {
                product_id: searchParams.get("product_id"),
                category_id: searchParams.get("category_id"),
                sub_category_id: searchParams.get("sub_category_id"),
                child_category_id: searchParams.get("child_category_id"),
            };
            if (Object.values(params).every((p) => !p)) return;

            try {
                const res = await getBreadcrumb(params);
                if (res?.status && Array.isArray(res?.breadcrumb)) {
                    setBreadcrumbData(res.breadcrumb);
                }
            } catch (error) {
                console.error("❌ Failed to fetch breadcrumb:", error);
            }
        };

        fetchBreadcrumb();
    }, [location.search]);

    useEffect(() => {
        if (productId) {
            setLoading(true);
            setProduct(null);
            getProductDetails({ product_id: productId, vendor_id: vendorId })
                .then((res) => {
                    if (res?.status && res?.data?.length > 0) {
                        const data = res.data;
                        const summary = res.variant_summary || [];
                        setOtherVendorDiscounts(res.other_vendors || []);

                        const parsedVariants = data.map((variant) => ({
                            ...variant,
                            variantAttributes: JSON.parse(variant.varientData || "{}"),
                        }));

                        setRequestToQuote(data[0]?.request_to_quote || "No");
                        setVariantList(parsedVariants);
                        setVariantSummary(summary);

                        const mainProduct =
                            parsedVariants.find((p) => p.id.toString() === productId) ||
                            parsedVariants[0];

                        setProduct(mainProduct);
                    } else {
                        setProduct(null);
                    }
                })
                .catch((err) => {
                    console.error("Error fetching product details:", err);
                    setProduct(null);
                })
                .finally(() => setLoading(false));
        }
    }, [productId, vendorId, setLoading]);


    console.log(product?.brand_name, "detail");


    useEffect(() => {
        if (productId) {
            getProductReviews({ product_id: productId })
                .then((reviewData) => {
                    if (reviewData.status) {
                        setReviews(reviewData.reviews || []);
                        setAverageRating(reviewData.average_rating || 0);
                        setTotalReviews(reviewData.total_reviews || 0);
                        setTotalRatings(reviewData.total_ratings || 0);
                        setRatingBreakdown(reviewData.rating_breakdown || null);
                    }
                })
                .catch((err) => console.error("Error fetching product reviews:", err));

            getSimilarProducts({ product_id: productId })
                .then((res) => {
                    setSimilarProducts(res?.data?.data || []);
                })
                .catch((err) => console.error("Error fetching similar products:", err));
        }
    }, [productId]);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [productId]);

    const openQuoteModal = () => {
        if (!user) {
            setIsLoginModalOpen(true);
        } else {
            setIsModalOpen(true);
        }
    };

    // --- Review breakdown ---
    const breakdown = ratingBreakdown || {
        "5": 0,
        "4": 0,
        "3": 0,
        "2": 0,
        "1": 0,
    };
    const totalBreakdownRatings = Object.values(breakdown).reduce(
        (a, b) => a + b,
        0
    );

    const ratingLevels = [
        { level: 5, count: breakdown["5"] },
        { level: 4, count: breakdown["4"] },
        { level: 3, count: breakdown["3"] },
        { level: 2, count: breakdown["2"] },
        { level: 1, count: breakdown["1"] },
    ];

    const getBarColor = (level) => {
        if (level >= 4) return "bar-green";
        if (level === 3) return "bar-light-green";
        if (level === 2) return "bar-orange";
        return "bar-red";
    };

    if (loading) {
        return <FullScreenLoader />;
    }

    if (!product) {
        return (
            <div>
                <h1 style={{ textAlign: "center", padding: "50px" }}>
                    Product not found
                </h1>
            </div>
        );
    }

    console.log("bread", breadcrumbData)

    return (
        <div className="product-details">
            {breadcrumbData.length > 0 && (
                <Breadcrumb breadcrumbData={breadcrumbData} />
            )}
            <ProductGallery
                product={product}
                variantList={variantList}
                variantSummary={variantSummary}
                requestToQuote={requestToQuote}
                openQuoteModal={openQuoteModal}
                isModalOpen={isModalOpen}
                setIsModalOpen={setIsModalOpen}
                otherVendorDiscounts={otherVendorDiscounts}
            />

            <RequestQuoteModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />



            {similarProducts?.length > 0 && (
                <div className="similar-products-section">
                    <h1 className="similarhead">More From {product.brand_name}</h1>
                    <CardSlider
                        items={similarProducts}
                        slidesToShow={5}
                        renderItem={(item) => (
                            <ProductCard
                                key={item.id}
                                product={item}
                                isBrand={false}
                                showIcons={true}
                                variantSummary={item.variant_summary || []}
                            />


                        )}
                    />
                </div>
            )}
            <div className="reviews-section-container">
                <h1>Reviews & Ratings</h1>
                <div className="reviewsandrating">
                    <div className="review-summary">
                        <div className="summary-left">
                            <p className="average-rating-display">
                                {averageRating?.toFixed(1)} <span className="star-icon">★</span>
                            </p>
                            <p className="total-ratings-text">
                                {totalRatings?.toLocaleString()} Ratings
                            </p>
                            <p className="total-reviews-text">
                                & {totalReviews?.toLocaleString()} Reviews
                            </p>
                        </div>
                        <div className="summary-right">
                            {ratingLevels.map(({ level, count }) => {
                                const percentage =
                                    totalBreakdownRatings > 0
                                        ? (count / totalBreakdownRatings) * 100
                                        : 0;
                                return (
                                    <div className="rating-bar-row" key={level}>
                                        <span className="rating-label">{level} ★</span>
                                        <div className="progress-bar-container">
                                            <div
                                                className={`progress-bar ${getBarColor(level)}`}
                                                style={{ width: `100%` }}
                                            ></div>
                                        </div>
                                        <span className="rating-count">
                                            {count?.toLocaleString()}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="review-list">
                        {reviews && reviews.length > 0 ? (
                            <div className="review-scroll-container">
                                {reviews.map((review, index) => (
                                    <div className="review-item" key={index}>
                                        <div className="review-header">
                                            <span className="reviewer-name">{review.user_name}</span>
                                            <span className="review-stars">
                                                {"★".repeat(review.rating)}
                                                {"☆".repeat(5 - review.rating)}
                                            </span>
                                            <span className="review-date">
                                                {new Date(review.created_at).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <strong className="review-title">{review.title}</strong>
                                        <p className="review-text">{review.comment}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p>No reviews yet for this product.</p>
                        )}
                    </div>

                </div>

            </div>
            {isLoginModalOpen && (
                <LoginModal
                    isModalOpen={isLoginModalOpen}
                    setIsModalOpen={setIsLoginModalOpen}
                    onClose={() => setIsLoginModalOpen(false)}
                />
            )}
        </div>
    );
};

export default ProductDetails;
