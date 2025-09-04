import ProductCard from "../ProductCard/ProductCard";

function App() {
    const product = {
        imageUrl: 'https://thedealsmart.ae/media/variant_images/existing-1680-1_YWcBL7X.webp',
        features: '12 MP ultra-wide camera for HD photos and video&T...',
        title: 'Ray Ban Headliner glasses Shiny Black frames with Polarised Green sun lenses',
        currentPrice: '1350 AED',
        originalPrice: '1500.00 AED',
        discount: '↓10%',
    };

    return (
        <div style={{ padding: '20px', display: 'flex', justifyContent: 'center' }}>
            <ProductCard
                imageUrl={product.imageUrl}
                features={product.features}
                title={product.title}
                currentPrice={product.currentPrice}
                originalPrice={product.originalPrice}
                discount={product.discount}
            />
        </div>
    );
}

export default App;