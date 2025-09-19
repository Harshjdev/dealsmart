import { useEffect, useState, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { getProducts } from "../../store/Services/AllApi";
import ProductCard from "../../Components/ProductCard/ProductCard";
import FullScreenLoader from "../../Components/FullScreenLoader/FullScreenLoader";
import { useLoader } from "../../Context/LoaderContext";
import { FaChevronDown } from "react-icons/fa";
import { FaChevronUp } from "react-icons/fa";
import { useMemo } from "react";
import "./Shop.css";
import Breadcrumb from "../../Components/BreadCrumb/BreadCrumb";
import { getBreadcrumb } from "../../store/Services/AllApi";
import { useContext } from "react";
import LoginModal from "../../Components/Login/LoginModal";
import { UserContext } from "../../Context/UserContext";
const Shop = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [filterVariants, setFilterVariants] = useState([]);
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
    const [maxPriceValue, setMaxPriceValue] = useState(10000);
    const [localPriceRange, setLocalPriceRange] = useState([0, 2000]);
    const isInitialMount = useRef(true);
    const [isMobile, setIsMobile] = useState(false);
    const [openFilterGroups, setOpenFilterGroups] = useState({});
    const searchQuery = searchParams.get("search") || "";
    const [activeFilterType, setActiveFilterType] = useState(null);
    const [breadcrumbData, setBreadcrumbData] = useState([]);
    const { isLoginModalOpen, setIsLoginModalOpen } = useContext(UserContext);





    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth <= 768);
        handleResize();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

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


    const brandMap = useMemo(() => {
        const map = {};
        brands.forEach(b => {
            map[b.id] = b.name;
        });
        return map;
    }, [brands]);

    const fetchProducts = async (page = 1, currentFilters) => {
        setLoading(true);
        try {
            const params = {};


            const filtersToApply = currentFilters || selectedFilters;

            if (searchQuery) {
                params.search = searchQuery;
            }


            if (filtersToApply.brand?.length > 0) params.brand_id = filtersToApply.brand.join(",");
            if (filtersToApply.category?.length > 0) params.category_id = filtersToApply.category.join(",");
            if (filtersToApply.subCategory?.length > 0) params.sub_category_id = filtersToApply.subCategory.join(",");
            if (filtersToApply.tag?.length > 0) params.tag_id = filtersToApply.tag.join(",");
            if (filtersToApply.rating) params.rating = filtersToApply.rating;
            params.min_price = filtersToApply.minPrice;
            params.max_price = filtersToApply.maxPrice;


            Object.keys(filtersToApply).forEach((key) => {
                if (
                    !["brand", "category", "subCategory", "tag", "minPrice", "maxPrice", "rating"].includes(key) &&
                    filtersToApply[key]?.length > 0
                ) {
                    params[`searchvariant[${key}]`] = filtersToApply[key].join(",");
                }
            });


            params.page = page.toString();
            params.per_page = pagination.perPage.toString();

            console.log("📦 API Payload:", params);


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
            setFilterVariants(response.filter_variants || []);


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

    console.log(categories, 'catttt')

    const categoryMap = useMemo(() => {
        const map = {};
        categories.forEach(cat => {
            map[cat.id] = cat.name;
        });
        return map;
    }, [categories]);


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


        searchParams.forEach((value, key) => {
            if (key.startsWith("searchvariant[")) {
                const variantKey = key.replace("searchvariant[", "").replace("]", "");
                newFilters[variantKey] = value.split(",");
            }
        });


        if (isInitialMount.current || maxPriceValue !== 2000) {
            setLocalPriceRange([newFilters.minPrice, newFilters.maxPrice]);
        }

        const filtersChanged = JSON.stringify(newFilters) !== JSON.stringify(selectedFilters);

        if (filtersChanged) {
            setSelectedFilters(newFilters);
            fetchProducts(1, newFilters);
        } else if (isInitialMount.current || searchQuery) {

            fetchProducts(1, newFilters);
        }

        isInitialMount.current = false;

    }, [searchParams, maxPriceValue, searchQuery]);




    useEffect(() => {
        if (!isInitialMount.current) {
            const params = {};


            if (selectedFilters.brand?.length > 0) params.brand_id = selectedFilters.brand.join(",");
            if (selectedFilters.category?.length > 0) params.category_id = selectedFilters.category.join(",");
            if (selectedFilters.subCategory?.length > 0) params.sub_category_id = selectedFilters.subCategory.join(",");
            if (selectedFilters.tag?.length > 0) params.tag_id = selectedFilters.tag.join(",");
            if (selectedFilters.minPrice !== 0) params.min_price = selectedFilters.minPrice.toString();
            if (selectedFilters.maxPrice !== maxPriceValue) params.max_price = selectedFilters.maxPrice.toString();
            if (selectedFilters.rating) params.rating = selectedFilters.rating.toString();


            Object.keys(selectedFilters).forEach((key) => {
                if (
                    !["brand", "category", "subCategory", "tag", "minPrice", "maxPrice", "rating"].includes(key) &&
                    selectedFilters[key]?.length > 0
                ) {
                    params[`searchvariant[${key}]`] = selectedFilters[key].join(",");
                }
            });


            params.page = pagination.currentPage;

            setSearchParams(params);
        }

    }, [selectedFilters, pagination.currentPage]);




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
        setSelectedFilters((prev) => {
            const newFilters = { ...prev, [type]: value };

            console.log("🎯 Full selectedFilters:", newFilters);

            return newFilters;
        });
    };



    const isDynamicFilterOptionSelected = (filterCode, optionValue) => {
        return selectedFilters[filterCode]?.includes(optionValue) || false;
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
    const toggleFilterGroup = (code) => {
        setOpenFilterGroups((prev) => ({
            ...prev,
            [code]: !prev[code],
        }));
    };
    console.log(brands, "bbbbbbb")

    if (loading) return <FullScreenLoader />;

    return (
        <div className="shopparent">
            {breadcrumbData.length > 0 && (
                <Breadcrumb breadcrumbData={breadcrumbData} />
            )}
            <div className="shopcontainer">

                <div className="filters-container">
                    {isMobile ? (
                        <>
                            {/* Mobile: Filter Buttons */}
                            <div className="filter-buttons">
                                {/* Brand Button */}
                                <button className="filter-btn" onClick={() => setActiveFilterType("brand")}>
                                    Brands
                                </button>

                                {/* Dynamic Filter Buttons */}
                                {filterVariants.map((filter) => (
                                    <button
                                        key={filter.code}
                                        className="filter-btn"
                                        onClick={() => setActiveFilterType(filter.code)}
                                    >
                                        {filter.name}
                                    </button>
                                ))}
                            </div>
                            {Object.entries(selectedFilters).some(([key, value]) =>
                                Array.isArray(value) && value.length > 0
                            ) && (
                                    <div className="selected-filters-wrapper">
                                        <div className="selected-filters">
                                            {Object.entries(selectedFilters).map(([key, value]) => {
                                                if (Array.isArray(value) && value.length > 0) {
                                                    return value.map((val) => {
                                                        // Use map lookup for brands
                                                        const displayName = key === "brand" ? brandMap[val] || val
                                                            : key === "category_id" ? categoryMap[val] || val
                                                                : val;


                                                        return (
                                                            <span key={`${key}-${val}`} className="filter-chip">
                                                                {displayName}
                                                                <button
                                                                    className="remove-btn"
                                                                    onClick={() => {
                                                                        const newValues = selectedFilters[key].filter(v => v !== val);
                                                                        handleFilterChange(key, newValues);
                                                                        fetchProducts(1, { ...selectedFilters, [key]: newValues });
                                                                    }}
                                                                >
                                                                    ×
                                                                </button>
                                                            </span>
                                                        );
                                                    });
                                                }
                                                return null;
                                            })}
                                        </div>

                                        <button
                                            className="clear-all-btn"
                                            onClick={() => {
                                                const clearedFilters = { ...selectedFilters };
                                                Object.keys(clearedFilters).forEach((key) => {
                                                    if (Array.isArray(clearedFilters[key])) clearedFilters[key] = [];
                                                });
                                                setSelectedFilters(clearedFilters);
                                                fetchProducts(1, clearedFilters);
                                            }}
                                        >
                                            Clear All
                                        </button>
                                    </div>
                                )}

                            {/* Price Slider (always visible) */}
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
                            {activeFilterType && (
                                <div className="modal-overlay">
                                    <div className="modal-box">
                                        <button className="close-btn" onClick={() => setActiveFilterType(null)}>✖</button>

                                        {/* Brand Modal */}
                                        {activeFilterType === "brand" && (
                                            <>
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
                                                                    const newValues = e.target.checked
                                                                        ? [...selectedFilters.brand, brandId]
                                                                        : selectedFilters.brand.filter((id) => id !== brandId);
                                                                    handleFilterChange("brand", newValues);
                                                                }}
                                                            />
                                                            <label htmlFor={`brand-${brand.id}`}>{brand.name}</label>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </>
                                        )}

                                        {/* Dynamic Filter Modal */}
                                        {filterVariants.map(
                                            (filter) =>
                                                activeFilterType === filter.code && (
                                                    <div key={filter.code}>
                                                        <h3 className="modal-title">{filter.name}</h3>
                                                        <ul>
                                                            {Object.entries(filter.values).map(([id, option]) => (
                                                                <li key={id}>
                                                                    <input
                                                                        type="checkbox"
                                                                        id={`${filter.code}-${id}`}
                                                                        checked={isDynamicFilterOptionSelected(filter.code, option.value)}
                                                                        onChange={(e) => {
                                                                            const newValues = e.target.checked
                                                                                ? [...(selectedFilters[filter.code] || []), option.value]
                                                                                : selectedFilters[filter.code]?.filter((v) => v !== option.value) || [];
                                                                            handleFilterChange(filter.code, newValues);
                                                                        }}
                                                                    />
                                                                    <label htmlFor={`${filter.code}-${id}`}>{option.value}</label>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )
                                        )}

                                        {/* Actions */}
                                        <div className="modal-actions">
                                            <button
                                                className="apply-btn"
                                                onClick={() => {
                                                    fetchProducts(1, selectedFilters);
                                                    setActiveFilterType(null);
                                                }}
                                            >
                                                Apply
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="filtersec">
                            <h1>Filters</h1>


                            {Object.entries(selectedFilters).some(([key, value]) =>
                                Array.isArray(value) && value.length > 0
                            ) && (
                                    <div className="selected-filters-wrapper">
                                        <div className="selected-filters">
                                            {Object.entries(selectedFilters).map(([key, value]) => {
                                                if (Array.isArray(value) && value.length > 0) {
                                                    return value.map((val) => {
                                                        // Use map lookup for brands
                                                        const displayName = key === "brand" ? brandMap[val] || val
                                                            : key === "category_id" ? categoryMap[val] || val
                                                                : val;


                                                        return (
                                                            <span key={`${key}-${val}`} className="filter-chip">
                                                                {displayName}
                                                                <button
                                                                    className="remove-btn"
                                                                    onClick={() => {
                                                                        const newValues = selectedFilters[key].filter(v => v !== val);
                                                                        handleFilterChange(key, newValues);
                                                                        fetchProducts(1, { ...selectedFilters, [key]: newValues });
                                                                    }}
                                                                >
                                                                    ×
                                                                </button>
                                                            </span>
                                                        );
                                                    });
                                                }
                                                return null;
                                            })}
                                        </div>

                                        <button
                                            className="clear-all-btn"
                                            onClick={() => {
                                                const clearedFilters = { ...selectedFilters };
                                                Object.keys(clearedFilters).forEach((key) => {
                                                    if (Array.isArray(clearedFilters[key])) clearedFilters[key] = [];
                                                });
                                                setSelectedFilters(clearedFilters);
                                                fetchProducts(1, clearedFilters);
                                            }}
                                        >
                                            Clear All
                                        </button>
                                    </div>
                                )}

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
                                                let newFilterValues;

                                                if (e.target.checked) {
                                                    newFilterValues = [...selectedFilters.brand, brandId];
                                                } else {
                                                    newFilterValues = selectedFilters.brand.filter((id) => id !== brandId);
                                                }

                                                const updatedFilters = {
                                                    ...selectedFilters,
                                                    brand: newFilterValues,
                                                };


                                                handleFilterChange("brand", newFilterValues);


                                                fetchProducts(1, updatedFilters);
                                            }}
                                        />
                                        <label htmlFor={`brand-${brand.name}`}>{brand.name}</label>
                                    </li>
                                ))}
                            </ul>


                            {/* Dynamic filters from filter_variants */}
                            {filterVariants.map((filter) => (
                                <div key={filter.code} className="filter-group">
                                    <h4
                                        className="filter-header"
                                        onClick={() => toggleFilterGroup(filter.code)}
                                    >
                                        {filter.name}
                                        <span>
                                            {openFilterGroups[filter.code] ? <FaChevronUp /> : <FaChevronDown />}
                                        </span>
                                    </h4>

                                    {openFilterGroups[filter.code] && (
                                        <ul className="filter-options">
                                            {Object.entries(filter.values).map(([id, option]) => (
                                                <li key={id}>
                                                    <input
                                                        type="checkbox"
                                                        id={`${filter.code}-${id}`}

                                                        checked={isDynamicFilterOptionSelected(filter.code, option.value)}
                                                        onChange={(e) => {
                                                            let newFilterValues;
                                                            if (e.target.checked) {
                                                                newFilterValues = [...(selectedFilters[filter.code] || []), option.value];
                                                            } else {
                                                                newFilterValues = selectedFilters[filter.code]?.filter((v) => v !== option.value) || [];
                                                            }

                                                            const updatedFilters = {
                                                                ...selectedFilters,
                                                                [filter.code]: newFilterValues,
                                                            };


                                                            handleFilterChange(filter.code, newFilterValues);


                                                            fetchProducts(1, updatedFilters);
                                                        }}

                                                    />
                                                    <label htmlFor={`${filter.code}-${id}`}>{option.value}</label>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            ))}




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
                                            handleLocalPriceChange(
                                                Math.min(newMin, localPriceRange[1]),
                                                localPriceRange[1]
                                            );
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
                                            handleLocalPriceChange(
                                                localPriceRange[0],
                                                Math.max(newMax, localPriceRange[0])
                                            );
                                        }}
                                        onMouseUp={handlePriceSliderMouseUp}
                                        onTouchEnd={handlePriceSliderMouseUp}
                                        className="range-max"
                                    />
                                    <div
                                        className="range-selected-track"
                                        style={{
                                            left: `${(localPriceRange[0] / maxPriceValue) * 100}%`,
                                            width: `${((localPriceRange[1] - localPriceRange[0]) / maxPriceValue) * 100
                                                }%`,
                                        }}
                                    ></div>
                                </div>
                                <p>
                                    Price: {localPriceRange[0]} AED - {localPriceRange[1]} AED
                                </p>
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

export default Shop;
