import { useEffect, useState } from "react";
import Layout from "../../Layout";
import { getbrands } from "../../store/Services/AllApi";
import "./Brands.css";
import FullScreenLoader from "../../Components/FullScreenLoader/FullScreenLoader";
import { useLoader } from "../../Context/LoaderContext";
import BrandCard from "../../Components/BrandCard/BrandCard";

const Brands = () => {
    const [brandData, setBrandsData] = useState([]);
    const { loading, setLoading } = useLoader();

    useEffect(() => {
        setLoading(true);
        getbrands({ body: {} })
            .then((brandsres) => {
                if (brandsres?.status && Array.isArray(brandsres.data)) {
                    setBrandsData(brandsres.data); // ✅ keep full API response
                } else {
                    setBrandsData([]);
                }
            })
            .catch(() => setBrandsData([]))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div>
            <h1 className="brands-title">All Brands</h1>

            {loading ? (
                <FullScreenLoader />
            ) : (
                <div className="brands-grid">
                    {brandData.length > 0 ? (
                        brandData.map((brand) => (
                            <BrandCard key={brand.id} brand={brand} />
                        ))
                    ) : (
                        <p>No brands found.</p>
                    )}
                </div>
            )}
        </div>
    );
};

export default Brands;
