import { useRef } from "react";
import { ChevronUp, ChevronDown } from "lucide-react"; // optional icons

export default function VerticalThumbnailSlider({ galleryImages, setHoveredImage }) {
    const sliderRef = useRef(null);

    const scrollUp = () => {
        if (sliderRef.current) {
            sliderRef.current.scrollBy({ top: -100, behavior: "smooth" }); // scroll up
        }
    };

    const scrollDown = () => {
        if (sliderRef.current) {
            sliderRef.current.scrollBy({ top: 100, behavior: "smooth" }); // scroll down
        }
    };

    return (
        <div className="flex flex-col items-center w-[100px]">
            {/* Up Button */}
            <button onClick={scrollUp} className="p-2 rounded-full bg-gray-200 hover:bg-gray-300">
                <ChevronUp />
            </button>

            {/* Thumbnails */}
            <div
                ref={sliderRef}
                className="thumbnail-slider overflow-y-auto max-h-[400px] flex flex-col gap-2"
            >
                {galleryImages.map((img, i) => (
                    <div
                        key={img || i}
                        className="thumbnail-box cursor-pointer border border-transparent hover:border-blue-500 rounded"
                        onClick={() => setHoveredImage(img)}
                    >
                        <img src={img} alt={`Thumb ${i}`} className="thumbnail-image w-[80px] h-[60px] object-cover rounded" />
                    </div>
                ))}
            </div>

            {/* Down Button */}
            <button onClick={scrollDown} className="p-2 rounded-full bg-gray-200 hover:bg-gray-300">
                <ChevronDown />
            </button>
        </div>
    );
}
