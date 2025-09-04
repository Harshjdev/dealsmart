import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "./ProductGridCard.css";

const ProductGridCard = ({ product }) => {
    const navigate = useNavigate();
    const { feature_image_url, brand_name, product_name, price, slug, id, vendor_id } = product;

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
                <p className="grid-card-brand">{brand_name}</p>
                {product_name && <p className="grid-card-title">{product_name}</p>}
                {price && <p className="grid-card-price">AED {price.toFixed(2)}</p>}
            </div>
        </div>
    );
};

export default ProductGridCard;
