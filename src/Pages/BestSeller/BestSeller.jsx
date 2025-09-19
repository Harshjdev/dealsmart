import { useEffect, useState } from 'react'
import { featureProduct } from '../../store/Services/AllApi';
import ProductCard from '../../Components/ProductCard/ProductCard';
import { useContext } from "react";
import { UserContext } from "../../Context/UserContext";
import LoginModal from "../../Components/Login/LoginModal";
const BestSeller = () => {
    const [featureProductData, setFeatProductData] = useState([]);
    const { isLoginModalOpen, setIsLoginModalOpen } = useContext(UserContext);

    useEffect(() => {
        featureProduct({ body: {} })
            .then((featprodres) => {
                setFeatProductData(
                    Array.isArray(featprodres?.data) ? featprodres.data : []
                );
            })
            .catch(() => setFeatProductData([]));
    }, []);
    return (
        <div>
            <h1 className='brands-title'>Best Seller</h1>
            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(5, 1fr)",
                gap: "20px",
            }}>
                {featureProductData.map((product) => (
                    <ProductCard
                        key={product.id}
                        product={product}
                        isBrand={false}
                        showIcons={true}
                    />
                ))}
            </div>
            {isLoginModalOpen && (
                <LoginModal
                    isModalOpen={isLoginModalOpen}
                    setIsModalOpen={setIsLoginModalOpen}
                    onClose={() => setIsLoginModalOpen(false)} // Add this prop
                />
            )}
        </div>
    )
}

export default BestSeller