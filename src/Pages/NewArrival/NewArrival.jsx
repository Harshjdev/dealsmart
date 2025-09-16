import { useEffect, useState } from "react";
import { newarrival } from "../../store/Services/AllApi";
import ProductCard from "../../Components/ProductCard/ProductCard";

const NewArrival = () => {
    const [newArrival, setNewArrival] = useState([]); // state is an array

    useEffect(() => {
        newarrival({ body: {} })
            .then((response) => {
                if (response?.status && Array.isArray(response.data)) {
                    setNewArrival(response.data); // set array directly
                    console.log(response.data, "arrival"); // log correct data
                } else {
                    setNewArrival([]); // fallback to empty array
                }
            })
            .catch(() => setNewArrival([]));
    }, []);

    return (
        <div>
            <h2 className="brands-title">New Arrivals</h2>
            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(5, 1fr)", // 5 cards per row
                gap: "20px",
            }}>
                {newArrival.map((product) => (
                    <ProductCard
                        key={product.id}
                        product={product} // pass single product
                        isBrand={false}
                        showIcons={true}
                    />
                ))}
            </div>
        </div>
    );
};

export default NewArrival;
