import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import useEmblaCarousel from 'embla-carousel-react';
import "./CategoryCarousal.css";
import "../Carousal/Carousal.css";
import { MdOutlineKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";
import { cordsCategory } from '../../store/Services/AllApi';

const buildCategoryPaths = (categories) => {
    return categories.map((category) => ({
        id: category.id,
        name: category.title,
        imageUrl: category.image_url || null,
        path: { categoryId: category.id },
    }));
};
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
        loop: true, align: 'start', dragFree: true,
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
                    {[...categoriesWithImages, ...categoriesWithImages, ...categoriesWithImages].map((category, index) => (
                        <div className="category-carousel__slide" key={`${category.id}-${index}`}>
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