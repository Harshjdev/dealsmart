import { useEffect, useState } from "react";
import { newarrival } from "../../store/Services/AllApi";
import ProductCard from "../../Components/ProductCard/ProductCard";
import EmblaCarousel from "../../Components/Carousal/Carousal";
import img1 from "../../assets/arrivalbanner1.png";
import img2 from "../../assets/arrivalbanner2.png";
import { useContext } from "react";
import { UserContext } from "../../Context/UserContext";
import LoginModal from "../../Components/Login/LoginModal";

const NewArrival = () => {
    const [newArrival, setNewArrival] = useState([]);
    const { isLoginModalOpen, setIsLoginModalOpen } = useContext(UserContext);

    useEffect(() => {
        newarrival({ body: {} })
            .then((response) => {
                if (response?.status && Array.isArray(response.data)) {
                    setNewArrival(response.data);
                } else {
                    setNewArrival([]);
                }
            })
            .catch(() => setNewArrival([]));
    }, []);

    const banner = {
        data: [
            { image_url: img1 },
            { image_url: img2 }
        ]
    };

    return (
        <div>
            <EmblaCarousel banner={banner} />

            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(5, 1fr)",
                gap: "20px",
                marginTop: "30px"
            }}>
                {newArrival.map((product) => (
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
    );
};

export default NewArrival;
