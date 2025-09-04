import { useNavigate } from 'react-router-dom';
import './DisplayCard.css';

const DisplayCard = ({ image, title, discount, child_category_name, product }) => {
    const navigate = useNavigate();
    const truncateText = (text, wordLimit) => {
        if (!text) return "";
        const words = text.split(" ");
        if (words.length <= wordLimit) return text;
        return words.slice(0, wordLimit).join(" ") + " ...";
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
            <h3 className="display-card-title">  {truncateText(child_category_name || product.child_category_name, 10)}</h3>
            <p className="display-card-discount">Up to {discount}% Off</p>
        </div>
    );
};

export default DisplayCard;