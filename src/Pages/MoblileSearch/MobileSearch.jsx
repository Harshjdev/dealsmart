import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./MobileSearch.css";

const MobileSearch = ({ tagsData, categories }) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [recentSearches, setRecentSearches] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const saved = JSON.parse(localStorage.getItem("recentSearches")) || [];
        setRecentSearches(saved);
    }, []);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        const query = searchTerm.trim();
        if (query) {
            const prevSearches = JSON.parse(localStorage.getItem("recentSearches")) || [];
            const updatedSearches = [query, ...prevSearches.filter(q => q !== query)].slice(0, 5);
            localStorage.setItem("recentSearches", JSON.stringify(updatedSearches));
            navigate(`/shop?search=${encodeURIComponent(query)}`);
        }
    };

    const clearSearches = () => {
        localStorage.removeItem("recentSearches");
        setRecentSearches([]);
    };

    const handleRecentClick = (query) => {
        navigate(`/shop?search=${encodeURIComponent(query)}`);
    };

    const handleTagClick = (tagId) => {
        navigate(`/shop?tag=${tagId}`);
    };

    const handleCategoryClick = (categoryId) => {
        navigate(`/shop?category_id=${categoryId}&per_page=12`);
    };

    const tagListRaw = Array.isArray(tagsData)
        ? tagsData
        : Array.isArray(tagsData?.data)
            ? tagsData.data
            : [];
    const tagList = [...tagListRaw].sort((a, b) => b.used_count - a.used_count).slice(0, 8);

    const categoryList = Array.isArray(categories)
        ? categories.slice(0, 8)
        : Array.isArray(categories?.data)
            ? categories.data.slice(0, 8)
            : [];

    return (
        <div className="ms-search-page">
            <div className="ms-search-section">
                <form onSubmit={handleSearchSubmit} className="ms-search-form">
                    <input
                        type="text"
                        placeholder="Search for products..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        autoFocus
                        className="ms-search-input"
                    />
                    <button type="submit" className="ms-search-btn">Search</button>
                </form>

                {recentSearches.length > 0 && (
                    <div className="ms-recent-searches">
                        <div className="ms-recent-header">
                            <h4>Recent Searches</h4>
                            <button className="ms-clear-btn" onClick={clearSearches}>Clear</button>
                        </div>
                        <ul>
                            {recentSearches.map((item, index) => (
                                <li key={index} className="ms-recent-item">
                                    <span onClick={() => handleRecentClick(item)}>{item}</span>
                                    <button
                                        className="ms-remove-btn"
                                        onClick={() => {
                                            const updated = recentSearches.filter(s => s !== item);
                                            setRecentSearches(updated);
                                            localStorage.setItem("recentSearches", JSON.stringify(updated));
                                        }}
                                    >
                                        &times;
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>

            <div className="ms-top-tags">
                <h4>Top Searches</h4>
                <div className="ms-tags-list">
                    {tagList.length > 0 ? (
                        tagList.map((tag) => (
                            <span key={tag.id} className="ms-tag-item" onClick={() => handleTagClick(tag.id)}>
                                {tag.title}
                            </span>
                        ))
                    ) : (
                        <p>No tags found.</p>
                    )}
                </div>
            </div>

            <div className="ms-top-categories">
                <h4>Top Categories</h4>
                <div className="ms-category-grid">
                    {categoryList.length > 0 ? (
                        categoryList.map((cat) => (
                            <div
                                key={cat.id}
                                className="ms-category-card"
                                onClick={() => handleCategoryClick(cat.id)}
                            >
                                <img
                                    src={cat.image_url || "/default-category.png"}
                                    alt={cat.title || cat.category_name}
                                    className="ms-category-card-image"
                                />
                                <div className="ms-category-card-title">{cat.title || cat.category_name}</div>
                            </div>
                        ))
                    ) : (
                        <p>No categories found.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MobileSearch;
