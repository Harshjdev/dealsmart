import "./Gallery.css"
export default function Gallery({ images = [] }) {
    if (!images || images.length === 0) {
        return <p className="text-center">Loading gallery...</p>;
    }

    return (
        <div className="gallery-grid-container">
            {images.map((item) => (
                <div key={item.id} className="gallery-grid-item">
                    <img
                        src={item.image_url}
                        alt={item.title}
                        className="gallery-grid-image"
                    />
                </div>
            ))}
        </div>
    );
}