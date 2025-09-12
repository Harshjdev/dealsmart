import { useNavigate } from 'react-router-dom';
import './DisplayCard.css';

const DisplayCard = ({ image, title, discount, product, finalprice, price, mrp }) => {
    console.log(finalprice, "dddddddd")
    const navigate = useNavigate();

    const truncateText = (text, charLimit) => {
        if (!text) return "";
        return text.length > charLimit ? text.substring(0, charLimit) + "..." : text;
    };

    const handleNavtoDetail = () => {
        if (product.id && product.vendor_id) {
            navigate(`/product-details?product_id=${product.id}&vendor_id=${product.vendor_id}`);
        } else {
            toast.error("Product details missing!");
        }
    };

    return (
        <div className="display-card" onClick={handleNavtoDetail}>
            <img src={image} alt={title} className="display-card-image" />
            <p className="display-card-title">{truncateText(title, 25)}</p>
            <div className="price-section">
                <span >AED {finalprice}</span>
                <span className="mrp">AED {price}</span>
            </div>

            <p className="display-card-discount">Up to {discount}% Off</p>
        </div>
    );
};

export default DisplayCard;
