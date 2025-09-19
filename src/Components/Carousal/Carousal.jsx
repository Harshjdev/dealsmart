    import useEmblaCarousel from "embla-carousel-react";
    import Autoplay from "embla-carousel-autoplay";
    import { useCallback, useRef } from "react";
    import "./Carousal.css";
    import { MdOutlineKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";

    const EmblaCarousel = ({ banner }) => {
        const autoplayRef = useRef(null);
        const autoplayOptions = { delay: 3000, stopOnInteraction: false, stopOnMouseEnter: true };
        autoplayRef.current = Autoplay(autoplayOptions);

        const [emblaRef, emblaApi] = useEmblaCarousel(
            { loop: true },
            [autoplayRef.current]
        );

        const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
        const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

        const slides = Array.isArray(banner?.data)
            ? banner.data.map(item => item.image_url)
            : [];

        return (
            <div
                className="embla"
                onMouseEnter={() => autoplayRef.current.stop()}
            >
                <div className="embla__viewport" ref={emblaRef}>
                    <div className="embla__container">
                        {slides.map((src, index) => (
                            <div className="embla__slide" key={index}>
                                <img src={src} alt={`Slide ${index}`} />
                            </div>
                        ))}
                    </div>
                </div>
                <button className="embla__button embla__button--prev" onClick={scrollPrev}>
                    <MdOutlineKeyboardArrowLeft className="arrow-left" />
                </button>
                <button className="embla__button embla__button--next" onClick={scrollNext}>
                    <MdKeyboardArrowRight className="arrow-left" />
                </button>
            </div>
        );
    };

    export default EmblaCarousel;
