import { useState, useEffect, useRef } from 'react';
import './PriceRangeSlider.css'; // You'll create this CSS file

const PriceRangeSlider = ({ min, max, value, onChange, currencySymbol = 'AED' }) => {
    const [minVal, setMinVal] = useState(value[0]);
    const [maxVal, setMaxVal] = useState(value[1]);
    const minValRef = useRef(null);
    const maxValRef = useRef(null);
    const range = useRef(null);

    const getPercent = (value) => Math.round(((value - min) / (max - min)) * 100);

    useEffect(() => {
        if (maxValRef.current) {
            const minPercent = getPercent(minVal);
            const maxPercent = getPercent(Number(maxValRef.current.value));
            if (range.current) {
                range.current.style.left = `${minPercent}%`;
                range.current.style.width = `${maxPercent - minPercent}%`;
            }
        }
    }, [minVal, getPercent]);

    useEffect(() => {
        if (minValRef.current) {
            const minPercent = getPercent(Number(minValRef.current.value));
            const maxPercent = getPercent(maxVal);
            if (range.current) {
                range.current.style.left = `${minPercent}%`;
                range.current.style.width = `${maxPercent - minPercent}%`;
            }
        }
    }, [maxVal, getPercent]);

    useEffect(() => {
        onChange([minVal, maxVal]);
    }, [minVal, maxVal, onChange]);

    useEffect(() => {
        setMinVal(value[0]);
        setMaxVal(value[1]);
    }, [value]);

    return (
        <div className="price-slider-container">
            <input
                type="range"
                min={min}
                max={max}
                value={minVal}
                ref={minValRef}
                onChange={(event) => {
                    const value = Math.min(Number(event.target.value), maxVal - 1);
                    setMinVal(value);
                    event.target.value = value.toString();
                }}
                className={`thumb thumb--zindex-3 ${minVal > max - 100 ? 'thumb--zindex-5' : ''}`}
            />
            <input
                type="range"
                min={min}
                max={max}
                value={maxVal}
                ref={maxValRef}
                onChange={(event) => {
                    const value = Math.max(Number(event.target.value), minVal + 1);
                    setMaxVal(value);
                    event.target.value = value.toString();
                }}
                className="thumb thumb--zindex-4"
            />

            <div className="slider">
                <div className="slider__track" />
                <div ref={range} className="slider__range" />
                <div className="slider__left-value">{currencySymbol}{minVal}</div>
                <div className="slider__right-value">{currencySymbol}{maxVal}</div>
            </div>

            <div className="price-inputs">
                <div className="price-input-group">
                    <span className="label">Min</span>
                    <input
                        type="number"
                        value={minVal}
                        onChange={(e) => {
                            const newValue = Math.min(Number(e.target.value), maxVal - 1);
                            setMinVal(newValue);
                        }}
                        min={min}
                        max={maxVal - 1}
                    />
                </div>
                <span className="to-separator">to</span>
                <div className="price-input-group">
                    <span className="label">Max</span>
                    <div className="max-input-wrapper">
                        <span>{currencySymbol}</span>
                        <input
                            type="number"
                            value={maxVal}
                            onChange={(e) => {
                                const newValue = Math.max(Number(e.target.value), minVal + 1);
                                setMaxVal(newValue);
                            }}
                            min={minVal + 1}
                            max={max}
                        />
                        <span className="plus-symbol">+</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PriceRangeSlider;