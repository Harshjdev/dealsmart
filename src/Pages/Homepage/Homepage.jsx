import { useEffect, useState } from "react";
import Carousel from "../../Components/Carousal/Carousal";
import CategoryCarousel from "../../Components/CategoryCarousal/Categorycarousal";
import "./Homepage.css";
import ProductCard from "../../Components/ProductCard/ProductCard";
import {
    cordsCategory,
    getbrands,
    fetchDataByTable,
    getProducts,
    homeProduct,
    catelayout,
    brandlayout,
} from "../../store/Services/AllApi";
import Marquee from "../../Components/Marquee/Marquee";
import FullScreenLoader from "../../Components/FullScreenLoader/FullScreenLoader";
import _ from "lodash";
import CardSlider from "../../Components/CardSlider/CardSlider";
import Gallery from "../../Components/Gallery/Gallery";
import Carousal from "../../Components/Carousal/Carousal"
import { featureProduct } from "../../store/Services/AllApi";
import { catelayout as fetchCatelayout } from "../../store/Services/AllApi";
import DisplayCard from "../../Components/DisplayCard/DisplayCard";
import { catProduct } from "../../store/Services/AllApi";
import { brandProduct, brandlayout as fetchBrandLayout } from "../../store/Services/AllApi";
import ProductGridCard from "../../Components/ProductGridCard/ProductGridCard";
import { useNavigate } from "react-router-dom";
import { IoIosHome } from "react-icons/io";
import { FaSearch } from "react-icons/fa";
import { useWishlist } from "../../Context/WishListContext";
import { FaHeart } from "react-icons/fa";
import { FaUser } from "react-icons/fa";




// Helper function to flatten nested category data
const flattenCategories = (categories) => {
    let flatList = [];

    const traverse = (categoryNode, parentId = null) => {
        flatList.push({
            id: categoryNode.id,
            name: categoryNode.title,
            imageUrl: categoryNode.image_url || null,
            parentId: parentId,
        });

        if (categoryNode.subcategories && categoryNode.subcategories.length > 0) {
            categoryNode.subcategories.forEach((sub) => traverse(sub, categoryNode.id));
        }
    };

    categories.forEach((cat) => traverse(cat));
    return flatList;
};



const Homepage = () => {

    const navigate = useNavigate();
    const [categoryData, setCategoryData] = useState([]);
    const [brandData, setBrandsData] = useState([]);
    const [bannerData, setBannerData] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [subBannerData, setSubBannerData] = useState([]);
    const [featProductData, setFeatProductData] = useState([]);
    const [homeProductData, setHomeProductData] = useState([]);
    const [catelayoutData, setCatelayoutData] = useState([]);
    const [cateProductData, setCateProductData] = useState([]);
    const [brandLayoutData, setBrandLayoutData] = useState([]);
    const [brandProductData, setBrandProductData] = useState([]);
    const { wishlist } = useWishlist();


    const fetchProducts = async (page = 1, perPage = 12) => {
        setLoading(true);
        try {
            const response = await getProducts({ page, per_page: perPage });
            const data = response.data;

            // The API response structure has products under `data.data`
            if (data?.data && Array.isArray(data.data)) {
                setProducts(data.data);
            } else {
                setProducts([]);
            }
        } catch (err) {
            console.error("❌ PRODUCT API ERROR:", err);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };




    useEffect(() => {
        // Fetch Categories
        cordsCategory({ body: {} })
            .then((response) => {
                // which is exactly what the API provides.
                // So, we pass the entire response object to the state.
                if (response?.status && Array.isArray(response.data)) {
                    setCategoryData(response); // <-- CHANGE THIS LINE
                } else {
                    setCategoryData({ data: [] }); // Set a default structure on failure
                }
            })
            .catch(() => setCategoryData({ data: [] }));

        // Fetch Brands
        getbrands({ body: {} })
            .then((brandsres) => {
                if (brandsres?.status && Array.isArray(brandsres.data)) {
                    const formattedBrands = brandsres.data.map((item) => ({
                        id: item.id,
                        title: item.title,
                        imageUrl: item.image_url,
                    }));
                    setBrandsData(formattedBrands);
                }
            })
            .catch(() => setBrandsData([]));

        // Fetch Main Banner
        fetchDataByTable({ tableName: "banner" })
            .then((bannerres) => setBannerData(bannerres))
            .catch(() => setBannerData([]));

        // Fetch Sub Banner
        fetchDataByTable({ tableName: "sub_banner" })
            .then((subBannerRes) => setSubBannerData(subBannerRes.data || []))
            .catch(() => setSubBannerData([]));
        featureProduct({ body: {} })
            .then((featprodres) => {
                // Ensure items is always an array
                setFeatProductData(Array.isArray(featprodres?.data) ? featprodres.data : []);
            })
            .catch(() => setFeatProductData([]));

        homeProduct({ body: {} })
            .then((featprodres) => {
                setHomeProductData(Array.isArray(featprodres?.data) ? featprodres.data : []);
            })
            .catch(() => setHomeProductData([]));
        // Fetch initial set of products
        fetchProducts(1, 12);

    }, []);

    useEffect(() => {
        const fetchAllCategoriesAndProducts = async () => {
            try {
                // Fetch categories
                const catLayoutRes = await fetchCatelayout({ body: {} });
                const categories = Array.isArray(catLayoutRes?.data) ? catLayoutRes.data : [];
                setCatelayoutData(categories);

                if (categories.length > 0) {
                    // Fetch products for all categories in parallel
                    const productPromises = categories.map((cat) =>
                        catProduct({ category_id: cat.id, body: {} })
                    );

                    const productsResults = await Promise.all(productPromises);

                    // Map category ID to its products
                    const productsByCategory = {};
                    categories.forEach((cat, index) => {
                        productsByCategory[cat.id] = Array.isArray(productsResults[index]?.data)
                            ? productsResults[index].data
                            : [];
                    });

                    setCateProductData(productsByCategory);
                }
            } catch (error) {
                console.error("❌ Error fetching categories or products:", error);
                setCatelayoutData([]);
                setCateProductData({});
            }
        };

        fetchAllCategoriesAndProducts();
    }, []);

    useEffect(() => {
        const fetchAllBrandsAndProducts = async () => {
            try {
                // Fetch all brands
                const brandLayoutRes = await fetchBrandLayout({ body: {} });
                const brands = Array.isArray(brandLayoutRes?.data) ? brandLayoutRes.data : [];
                setBrandLayoutData(brands);

                if (brands.length > 0) {
                    // Fetch products for all brands in parallel
                    const productPromises = brands.map((brand) =>
                        brandProduct({ brand_id: brand.id, body: {} })
                    );

                    const productsResults = await Promise.all(productPromises);

                    // Map brand ID to its products
                    const productsByBrand = {};
                    brands.forEach((brand, index) => {
                        productsByBrand[brand.id] = Array.isArray(productsResults[index]?.data)
                            ? productsResults[index].data
                            : [];
                    });

                    setBrandProductData(productsByBrand);
                }
            } catch (error) {
                console.error("❌ Error fetching brands or products:", error);
                setBrandLayoutData([]);
                setBrandProductData({});
            }
        };

        fetchAllBrandsAndProducts();
    }, []);




    console.log(cateProductData, "cate product data");
    console.log(brandProductData, "brandproduct")



    return (
        <div>
            <Carousal banner={bannerData} />
            <CategoryCarousel categories={categoryData} />
            <h1 className="bestsellertxt">Best Sellers</h1>
            <CardSlider
                items={featProductData}
                slidesToShow={4}     // desktop slides
                customResponsive={1} // mobile slides slidesToShow={4}
                renderItem={(product) => (
                    <ProductCard
                        key={product.id}
                        product={product}
                        isBrand={false}
                        showIcons={true}
                    />
                )}
            />
            {loading && <FullScreenLoader />}


            <h1 className="bestsellertxt">Shop by Brand</h1>
            <Marquee brandsData={{ data: brandData }} speed={40} />

            <div className="main-container">
                {brandLayoutData.map((brand) => (
                    <section key={brand.id} className="brand-section"> {/* Use <section> for semantic HTML */}
                        <h2 className="brand-section-title">{brand.description}</h2> {/* H2 for section title */}

                        <div className="brand-products-grid">
                            {brandProductData[brand.id] && brandProductData[brand.id].length > 0 ? (
                                brandProductData[brand.id].slice(0, 4).map((product) => (
                                    <ProductGridCard key={product.id} product={product} />
                                ))
                            ) : (
                                <p className="no-products-message">No products available for this brand.</p>
                            )}
                        </div>
                        {brandProductData[brand.id] && brandProductData[brand.id] && (
                            <div className="brand-section-footer">
                                <button
                                    className="view-all-button"
                                    onClick={() => { navigate(`/shop?brand_id=${brand.id}&page=1`) }}>
                                    View All {brand.description} Products
                                </button>
                            </div>
                        )}
                    </section>
                ))}
            </div>


            <div>
                {catelayoutData.map((category) => (
                    <div key={category.id}>
                        <h3 className="catdesc">{category.description}</h3>
                        <CardSlider
                            items={cateProductData[category.id] || []}
                            slidesToShow={6}
                            className="cate-slider"
                            renderItem={(product) => (
                                <DisplayCard
                                    key={product.id}
                                    product={product}
                                    image={product.feature_image_url}
                                    title={product.title}
                                    discount={product.discount}
                                    description={`Price: AED ${product.final_price}`}
                                    child_category_name={product.child_category_name}
                                />
                            )}
                        />


                    </div>
                ))}
            </div>

            <section id="weekly-offer">
                <h2 className="bestsellertxt mt-6">Weekly Offers</h2>
                <>
                    <CardSlider
                        items={homeProductData}
                        slidesToShow={4}
                        renderItem={(product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                isBrand={false}
                                showIcons={true}
                            />
                        )}
                    />
                </>
            </section>

            <div class="bottom-navbar">
                <a href="#" class="botnav-icon">
                    <IoIosHome />
                </a>
                <a href="#" class="botnav-icon">
                    <FaSearch />
                </a>
                <a href="#" class="nav-item trips">
                    <span>Shop</span>
                </a>
                <a href="#" class="nav-item">
                    <div className="header-wishlist" >
                        <FaHeart className="wishlisticon" />
                        {wishlist.length > 0 && (
                            <span className="wishlist-badge">{wishlist.length}</span>
                        )}
                    </div>
                </a>
                <a href="#" class="botnav-icon">
                    <FaUser />
                </a>
            </div>


            <div>


            </div>


        </div >

    );
};

export default Homepage;