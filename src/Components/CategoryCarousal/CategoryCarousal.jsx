import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import useEmblaCarousel from 'embla-carousel-react';
import "./CategoryCarousal.css";
import "../Carousal/Carousal.css";
import { MdOutlineKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";
import { cordsCategory } from '../../store/Services/AllApi';

/**
 * Processes the nested category data from the API to create a flat list.
 * Each item in the list contains a 'path' object with all parent IDs needed for the URL.
 * @param {Array} categories - The raw nested category array from the API.
 * @returns {Array} A flat array of category objects.
 */
const buildCategoryPaths = (categories) => {
    const flatList = [];

    // Recursive function to traverse the category tree
    const traverse = (categoryNode, parentPath = {}) => {
        // 1. Determine the path for the current category
        let currentPath;
        if (!parentPath.categoryId) { // This is a top-level category
            currentPath = { categoryId: categoryNode.id };
        } else if (!parentPath.subCategoryId) { // This is a sub-category (level 2)
            currentPath = { ...parentPath, subCategoryId: categoryNode.id };
        } else { // This is a child-category (level 3)
            currentPath = { ...parentPath, childCategoryId: categoryNode.id };
        }

        // 2. Add the category to our flat list, including its full path
        flatList.push({
            id: categoryNode.id,
            name: categoryNode.title,
            imageUrl: categoryNode.image_url || null,
            path: currentPath, // Store the generated path object
        });

        // 3. Continue traversing if there are more subcategories
        if (categoryNode.subcategories && categoryNode.subcategories.length > 0) {
            categoryNode.subcategories.forEach((sub) => traverse(sub, currentPath));
        }
    };

    categories.forEach((cat) => traverse(cat));
    return flatList;
};

/**
 * Generates a URL query string from a path object.
 * @param {Object} path - The path object (e.g., { categoryId: 1, subCategoryId: 2 }).
 * @returns {string} The full URL for the shop page.
 */
const generateUrlFromPath = (path) => {
    const params = new URLSearchParams();
    if (path.categoryId) params.set('category_id', path.categoryId);
    if (path.subCategoryId) params.set('sub_category_id', path.subCategoryId);
    if (path.childCategoryId) params.set('child_category_id', path.childCategoryId);

    return `/shop?${params.toString()}`;
};


const CategoryCarousel = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [emblaRef, emblaApi] = useEmblaCarousel({
        loop: false, align: 'start', dragFree: true,           // allows smooth dragging
        containScroll: 'trimSnaps'
    });

    useEffect(() => {
        const fetchAndSetCategories = async () => {
            setLoading(true);
            try {
                const response = await cordsCategory({ body: {} });
                if (response?.status && Array.isArray(response.data)) {
                    // Use the new helper to build paths for each category
                    const categoriesWithPath = buildCategoryPaths(response.data);
                    setCategories(categoriesWithPath);
                } else {
                    setCategories([]);
                }
            } catch (error) {
                console.error("Error fetching categories for carousel:", error);
                setCategories([]);
            } finally {
                setLoading(false);
            }
        };

        fetchAndSetCategories();
    }, []);

    const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
    const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

    const categoriesWithImages = categories.filter(cat => cat.imageUrl);


    if (!categoriesWithImages.length) {
        return null;
    }

    return (
        <div className="category-carousel">
            <div className="category-carousel__viewport" ref={emblaRef}>
                <div className="category-carousel__container">
                    {categoriesWithImages.map((category) => (
                        <div className="category-carousel__slide" key={category.id}>
                            {/* Use the new URL generation function */}
                            <Link to={generateUrlFromPath(category.path)}>
                                <div className="category-item">
                                    <img src={category.imageUrl} alt={category.name} />
                                </div>
                                <p className="category-label">{category.name}</p>
                            </Link>
                        </div>
                    ))}
                </div>
            </div>

            <>
                <button
                    className="category-carousel__button category-carousel__button--prev"
                    onClick={scrollPrev}
                >
                    <MdOutlineKeyboardArrowLeft className="arrow-left" />
                </button>
                <button
                    className="category-carousel__button category-carousel__button--next"
                    onClick={scrollNext}
                >
                    <MdKeyboardArrowRight className="arrow-left" />
                </button>
            </>
        </div>
    );
};

export default CategoryCarousel;