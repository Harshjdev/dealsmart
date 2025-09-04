import { useState, useEffect } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import "./CardSlider.css";

// Custom Arrow Components
const NextArrow = ({ onClick }) => (
    <div className="arrow next" onClick={onClick}>
        <IoIosArrowForward />
    </div>
);

const PrevArrow = ({ onClick }) => (
    <div className="arrow prev" onClick={onClick}>
        <IoIosArrowBack />
    </div>
);

const CardSlider = ({
    items,
    renderItem,
    slidesToShow = 4,
    customResponsive = null,
    className = "",
}) => {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth <= 768);
        handleResize(); // initial check
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    // Slick settings for desktop/tablet
    const responsiveConfig = Array.isArray(customResponsive)
        ? customResponsive
        : [
            {
                breakpoint: 1024,
                settings: {
                    slidesToShow: Math.min(slidesToShow, 2),
                    slidesToScroll: 1,
                    centerMode: false,
                },
            },
        ];

    const slickSettings = {
        dots: false,
        infinite: items.length > slidesToShow,
        speed: 500,
        slidesToShow,
        slidesToScroll: 1,
        swipeToSlide: true, // allow free swipe per slide
        centerMode: false,
        centerPadding: "0px",
        nextArrow: <NextArrow />,
        prevArrow: <PrevArrow />,
        responsive: responsiveConfig,
    };

    // Mobile free scroll
    if (isMobile) {
        return (
            <div className={`card-slider-mobile ${className}`}>
                {items.map((item) => (
                    <div key={item.id || item._id} className="mobile-slide">
                        {renderItem(item)}
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className={`card-slider ${className}`}>
            <Slider {...slickSettings}>
                {items.map((item) => (
                    <div key={item.id || item._id}>{renderItem(item)}</div>
                ))}
            </Slider>
        </div>
    );
};

export default CardSlider;
