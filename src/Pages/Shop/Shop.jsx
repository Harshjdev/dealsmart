import { useEffect, useState, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { getProducts } from "../../store/Services/AllApi";
import ProductCard from "../../Components/ProductCard/ProductCard";
import FullScreenLoader from "../../Components/FullScreenLoader/FullScreenLoader";
import { useLoader } from "../../Context/LoaderContext";
import "./Shop.css";

const Shop = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        lastPage: 1,
        total: 0,
        perPage: 12,
    });
    const [brands, setBrands] = useState([]);
    const [categories, setCategories] = useState([]);
    const [tags, setTags] = useState([]);
    const [selectedFilters, setSelectedFilters] = useState({
        brand: [],
        category: [],
        subCategory: [],
        tag: [],
        minPrice: 0,
        maxPrice: 2000,
        rating: null,
    });
    const { loading, setLoading } = useLoader();
    const [maxPriceValue, setMaxPriceValue] = useState(10000); // slider max
    const [localPriceRange, setLocalPriceRange] = useState([0, 2000]); // slider local range
    const isInitialMount = useRef(true);
    const [openFilter, setOpenFilter] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    // Detect screen size
    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth <= 768);
        handleResize();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    // Fetch products from API
    const fetchProducts = async (page = 1, currentFilters) => {
        setLoading(true);
        try {
            const params = {};

            // Start with URL params
            searchParams.forEach((value, key) => {
                params[key] = value;
            });

            const filtersToApply = currentFilters || selectedFilters;

            if (filtersToApply.brand.length > 0) {
                params.brand_id = filtersToApply.brand.join(",");
            }
            if (filtersToApply.category.length > 0) {
                params.category_id = filtersToApply.category.join(",");
            }
            if (filtersToApply.subCategory.length > 0) {
                params.sub_category_id = filtersToApply.subCategory.join(",");
            }

            if (filtersToApply.tag.length > 0) {
                params.tag_id = filtersToApply.tag.join(",");
            }
            if (filtersToApply.rating) {
                params.rating = filtersToApply.rating;
            }
            params.min_price = filtersToApply.minPrice;
            params.max_price = filtersToApply.maxPrice;
            params.page = page.toString();
            params.per_page = pagination.perPage.toString();

            const response = await getProducts(params);
            const data = response.data;

            const mappedProducts = data.data.map((item) => ({
                id: item.id,
                title: item.title,
                vendor_id: item.vendor_id,
                imageUrl: item.feature_image_url,
                features: item.brand_name,
                secondaryImageUrl: item.secondary_image_url || null,
                currentPrice: item.final_price,
                originalPrice: item.price,
                discount: item.discount > 0 ? item.discount : 0,
                ...item,
            }));

            setProducts(mappedProducts);
            setFilteredProducts(mappedProducts);

            setPagination({
                currentPage: data.current_page,
                lastPage: data.last_page,
                total: data.total,
                perPage: parseInt(data.per_page),
            });

            setBrands(response.filter_brand || []);
            setTags(response.filter_tags || []);
            setCategories(response.filter_category || []);

            // Set max price from API
            if (response.max_price_available) {
                setMaxPriceValue(response.max_price_available);
                if (isInitialMount.current) {
                    setLocalPriceRange([0, response.max_price_available]);
                }
            }
        } catch (err) {
            console.error("❌ Error fetching products:", err);
        } finally {
            setLoading(false);
        }
    };

    // Sync URL params to selectedFilters
    useEffect(() => {
        const brandId = searchParams.get("brand_id");
        const categoryId = searchParams.get("category_id");
        const subCategoryId = searchParams.get("sub_category_id");
        const tagId = searchParams.get("tag_id");
        const minPrice = searchParams.get("min_price");
        const maxPrice = searchParams.get("max_price");
        const rating = searchParams.get("rating");

        const newFilters = {
            brand: brandId ? brandId.split(",") : [],
            category: categoryId ? categoryId.split(",") : [],
            subCategory: subCategoryId ? subCategoryId.split(",") : [],
            tag: tagId ? tagId.split(",") : [],
            minPrice: minPrice ? Number(minPrice) : 0,
            maxPrice: maxPrice ? Number(maxPrice) : maxPriceValue,
            rating: rating ? Number(rating) : null,
        };

        // Update local slider if initial mount or maxPrice changed
        if (isInitialMount.current || maxPriceValue !== 2000) {
            setLocalPriceRange([newFilters.minPrice, newFilters.maxPrice]);
        }

        if (JSON.stringify(newFilters) !== JSON.stringify(selectedFilters)) {
            setSelectedFilters(newFilters);
            fetchProducts(1, newFilters);
        } else if (isInitialMount.current) {
            fetchProducts(1, newFilters);
        }

        isInitialMount.current = false;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams, maxPriceValue]);

    // Sync selectedFilters to URL
    useEffect(() => {
        if (!isInitialMount.current) {
            const params = {};
            if (selectedFilters.brand.length > 0) params.brand_id = selectedFilters.brand.join(",");
            if (selectedFilters.category.length > 0) params.category_id = selectedFilters.category.join(",");
            if (selectedFilters.subCategory.length > 0) {
                params.sub_category_id = selectedFilters.subCategory.join(",");
            }
            if (selectedFilters.tag.length > 0) params.tag_id = selectedFilters.tag.join(",");
            if (selectedFilters.minPrice !== 0) params.min_price = selectedFilters.minPrice.toString();
            if (selectedFilters.maxPrice !== maxPriceValue) params.max_price = selectedFilters.maxPrice.toString();
            if (selectedFilters.rating) params.rating = selectedFilters.rating.toString();
            params.page = pagination.currentPage;

            setSearchParams(params);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedFilters, pagination.currentPage]);

    // Local product filtering for immediate UI feedback
    useEffect(() => {
        let temp = [...products];

        if (selectedFilters.brand.length > 0) {
            temp = temp.filter(p => selectedFilters.brand.includes(p.brand_id.toString()));
        }
        if (selectedFilters.tag.length > 0) {
            temp = temp.filter(p => p.tags && p.tags.some(tag => selectedFilters.tag.includes(tag.id.toString())));
        }
        temp = temp.filter(p => p.final_price >= selectedFilters.minPrice && p.final_price <= selectedFilters.maxPrice);
        if (selectedFilters.rating) {
            temp = temp.filter(p => p.rating >= selectedFilters.rating);
        }

        setFilteredProducts(temp);
    }, [selectedFilters, products]);

    const handleFilterChange = (type, value) => {
        setSelectedFilters((prev) => ({ ...prev, [type]: value }));
    };

    const handleLocalPriceChange = (newMin, newMax) => {
        setLocalPriceRange([newMin, newMax]);
    };

    const handlePriceSliderMouseUp = () => {
        if (localPriceRange[0] !== selectedFilters.minPrice || localPriceRange[1] !== selectedFilters.maxPrice) {
            setSelectedFilters((prev) => ({
                ...prev,
                minPrice: localPriceRange[0],
                maxPrice: localPriceRange[1],
            }));
        }
    };

    if (loading) return <FullScreenLoader />;

    return (
        <div className="shopcontainer">
            <div className="filters-container">
                {isMobile ? (
                    <>
                        {/* Mobile: Show Button */}
                        <div className="filter-buttons">
                            <button
                                className="filter-btn"
                                onClick={() => setOpenFilter(true)}
                            >
                                Brands
                            </button>
                        </div>
                        {/* Price Slider */}
                        <div className="filter-group">
                            <h4>Price</h4>
                            <div className="range-slider-container">
                                <input
                                    type="range"
                                    min={0}
                                    max={maxPriceValue}
                                    value={localPriceRange[0]}
                                    onChange={(e) => {
                                        const newMin = Number(e.target.value);
                                        handleLocalPriceChange(Math.min(newMin, localPriceRange[1]), localPriceRange[1]);
                                    }}
                                    onMouseUp={handlePriceSliderMouseUp}
                                    onTouchEnd={handlePriceSliderMouseUp}
                                    className="range-min"
                                />
                                <input
                                    type="range"
                                    min={0}
                                    max={maxPriceValue}
                                    value={localPriceRange[1]}
                                    onChange={(e) => {
                                        const newMax = Number(e.target.value);
                                        handleLocalPriceChange(localPriceRange[0], Math.max(newMax, localPriceRange[0]));
                                    }}
                                    onMouseUp={handlePriceSliderMouseUp}
                                    onTouchEnd={handlePriceSliderMouseUp}
                                    className="range-max"
                                />
                                <div
                                    className="range-selected-track"
                                    style={{
                                        left: `${(localPriceRange[0] / maxPriceValue) * 100}%`,
                                        width: `${((localPriceRange[1] - localPriceRange[0]) / maxPriceValue) * 100}%`,
                                    }}
                                ></div>
                            </div>
                            <p className="sliderprice">Price: {localPriceRange[0]} AED - {localPriceRange[1]} AED</p>
                        </div>

                        {/* Popup Modal */}
                        {openFilter && (
                            <div className="modal-overlay">
                                <div className="modal-box">
                                    <button
                                        className="close-btn"
                                        onClick={() => setOpenFilter(false)}
                                    >
                                        ✖
                                    </button>

                                    <h3 className="modal-title">Brand Filters</h3>

                                    <ul className="brand-list">
                                        {brands.map((brand) => (
                                            <li key={brand.id}>
                                                <input
                                                    type="checkbox"
                                                    id={`brand-${brand.id}`}
                                                    checked={selectedFilters.brand.includes(brand.id.toString())}
                                                    onChange={(e) => {
                                                        const brandId = brand.id.toString();
                                                        if (e.target.checked) {
                                                            handleFilterChange("brand", [...selectedFilters.brand, brandId]);
                                                        } else {
                                                            handleFilterChange(
                                                                "brand",
                                                                selectedFilters.brand.filter((id) => id !== brandId)
                                                            );
                                                        }
                                                    }}
                                                />
                                                <label htmlFor={`brand-${brand.id}`}>{brand.name}</label>
                                            </li>
                                        ))}
                                    </ul>

                                    <div className="modal-actions">
                                        <button
                                            className="apply-btn"
                                            onClick={() => setOpenFilter(false)}
                                        >
                                            Apply
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                ) : (
                    /* Desktop: Show inline filters */
                    <div className="filtersec">
                        <h1>Filters</h1>
                        <h4>Brand</h4>
                        <ul>
                            {brands.map((brand) => (
                                <li key={brand.id}>
                                    <input
                                        type="checkbox"
                                        id={`brand-${brand.id}`}
                                        checked={selectedFilters.brand.includes(brand.id.toString())}
                                        onChange={(e) => {
                                            const brandId = brand.id.toString();
                                            if (e.target.checked) {
                                                handleFilterChange("brand", [...selectedFilters.brand, brandId]);
                                            } else {
                                                handleFilterChange(
                                                    "brand",
                                                    selectedFilters.brand.filter((id) => id !== brandId)
                                                );
                                            }
                                        }}
                                    />
                                    <label htmlFor={`brand-${brand.id}`}>{brand.name}</label>
                                </li>
                            ))}
                        </ul>
                        {/* Price Slider */}
                        <div className="filter-group">
                            <h4>Price</h4>
                            <div className="range-slider-container">
                                <input
                                    type="range"
                                    min={0}
                                    max={maxPriceValue}
                                    value={localPriceRange[0]}
                                    onChange={(e) => {
                                        const newMin = Number(e.target.value);
                                        handleLocalPriceChange(Math.min(newMin, localPriceRange[1]), localPriceRange[1]);
                                    }}
                                    onMouseUp={handlePriceSliderMouseUp}
                                    onTouchEnd={handlePriceSliderMouseUp}
                                    className="range-min"
                                />
                                <input
                                    type="range"
                                    min={0}
                                    max={maxPriceValue}
                                    value={localPriceRange[1]}
                                    onChange={(e) => {
                                        const newMax = Number(e.target.value);
                                        handleLocalPriceChange(localPriceRange[0], Math.max(newMax, localPriceRange[0]));
                                    }}
                                    onMouseUp={handlePriceSliderMouseUp}
                                    onTouchEnd={handlePriceSliderMouseUp}
                                    className="range-max"
                                />
                                <div
                                    className="range-selected-track"
                                    style={{
                                        left: `${(localPriceRange[0] / maxPriceValue) * 100}%`,
                                        width: `${((localPriceRange[1] - localPriceRange[0]) / maxPriceValue) * 100}%`,
                                    }}
                                ></div>
                            </div>
                            <p>Price: {localPriceRange[0]} AED - {localPriceRange[1]} AED</p>
                        </div>
                    </div>
                )}
            </div>

            <div className={`productsec ${filteredProducts.length > 0 ? "grid-layout" : "empty-layout"}`}>
                {filteredProducts.length === 0 ? (
                    <div className="no-products">
                        <div className="no-products-icon">🛒</div>
                        <h2>No products found</h2>
                        <p>Try adjusting your filters or search again.</p>
                    </div>
                ) : (
                    <>
                        {filteredProducts.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                isBrand={false}
                                showIcons={true}
                            />
                        ))}
                        <div className="pagination">
                            {Array.from({ length: pagination.lastPage }, (_, i) => i + 1).map(
                                (pageNum) => (
                                    <button
                                        key={pageNum}
                                        className={`page-btn ${pageNum === pagination.currentPage ? "active" : ""}`}
                                        disabled={pageNum === pagination.currentPage}
                                        onClick={() => fetchProducts(pageNum)}
                                    >
                                        {pageNum}
                                    </button>
                                )
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Shop;
