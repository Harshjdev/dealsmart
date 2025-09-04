import "./BrandCard.css";
import { useNavigate } from "react-router-dom";

const BrandCard = ({ brand }) => {
    const navigate = useNavigate();

    const handleClick = () => {
        navigate(`/shop?brand_id=${brand.id}&page=1`);
    };

    return (
        <div className="brand-card" onClick={handleClick}>
            <div className="brand-image-container">
                <img
                    src={brand.image_url}
                    alt={brand.title}
                    className="brand-image"
                />
            </div>
            <div className="brand-info">
                <h3 className="brand-title">{brand.title}</h3>
            </div>
        </div>
    );
};

export default BrandCard;
