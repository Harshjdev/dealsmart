import "./ImageGrid.css"

const images = {
    main: 'https://thedealsmart.ae/media/banner/home-appliances-products-banner-design_1121038-1791.avif', // Main large image
    topRight: 'https://thedealsmart.ae/media/banner/download_3.jpg', // Top-right smaller image
    bottomRight: 'https://thedealsmart.ae/media/banner/headphones_cCOBxhB.jpg', // Bottom-right smaller image
    side: 'https://thedealsmart.ae/media/banner/png-transparent-technology-toy-technology-electronics-sale-banner-brand.png' // Tall side image with transparency
};

const ImageGrid = () => {
    return (
        <div className="image-grid-container">
            <div className="grid-item item-main">
                <img src={images.main} alt="Home Appliances" />
            </div>

            {/* Top-right image */}
            <div className="grid-item item-top-right">
                <img src={images.topRight} alt="Mountain landscape" />
            </div>

            {/* Bottom-right image */}
            <div className="grid-item item-bottom-right">
                <img src={images.bottomRight} alt="Pink headphones" />
            </div>

            {/* Tall image on the far right */}
            <div className="grid-item item-side">
                <img src={images.side} alt="Promotional gift" />
            </div>
        </div>
    );
};

export default ImageGrid;