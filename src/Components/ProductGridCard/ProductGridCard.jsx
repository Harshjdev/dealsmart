import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "./ProductGridCard.css";

const ProductGridCard = ({ product }) => {
    const navigate = useNavigate();
    const { feature_image_url, brand_name, product_name, final_price, slug, id, vendor_id, title } = product;

    const truncateText = (text, charLimit) => {
        if (!text) return "";

        // Remove spaces to measure character count
        const textWithoutSpaces = text.replace(/\s+/g, "");

        if (textWithoutSpaces.length <= charLimit) {
            return text; // No truncation needed
        }

        let count = 0;
        let result = "";

        for (let char of text) {
            if (char !== " ") count++;
            if (count > charLimit) {
                result += "...";
                break;
            }
            result += char;
        }

        return result;
    };


    const handleNavtoDetail = () => {
        if (id && vendor_id) {
            navigate(`/product-details?product_id=${id}&vendor_id=${vendor_id}`);
        } else {
            toast.error("Product details missing!");
        }
    };

    return (
        <div className="product-grid-card" onClick={handleNavtoDetail}>
            <div className="grid-card-image-wrapper">
                <img
                    src={feature_image_url}
                    alt={product_name || brand_name}
                    className="grid-card-image"
                />
            </div>
            <div className="grid-card-content">
                <p className="grid-card-brand">{truncateText(title, 26)}</p>
                {product_name && <p className="grid-card-title">{product_name}</p>}
                {final_price && <p className="grid-card-price">AED {final_price.toFixed(2)}</p>}
            </div>
        </div>
    );
};

export default ProductGridCard;
