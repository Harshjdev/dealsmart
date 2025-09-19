import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./OrderSuccess.css";
import { FaCheckCircle } from "react-icons/fa";

const OrderSuccess = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // Get orders array (fallback to empty array)
    const orders = location.state?.orders || [];

    const [expandedTitles, setExpandedTitles] = useState({});

    const toggleTitle = (orderIndex, itemIndex) => {
        const key = `${orderIndex}-${itemIndex}`;
        setExpandedTitles((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    const getShortTitle = (title) => {
        const words = title.split(" ");
        return words.length <= 9 ? title : words.slice(0, 9).join(" ") + "...";
    };

    const handleContinueShopping = () => {
        navigate("/");
    };

    // Compute total across all orders
    const grandTotal = orders.reduce((total, order) => {
        const orderTotal = order.items
            ? order.items.reduce((acc, item) => acc + Number(item.price), 0)
            : 0;
        return total + orderTotal;
    }, 0);

    return (
        <div className="order-success-wrapper">
            <div className="order-success-card">
                <h1 className="success-title">
                    <FaCheckCircle />
                    Order Placed Successfully!</h1>
                <p className="thank-you-msg">Thank you for shopping with us.</p>
                {orders.length > 1 && (
                    <div className="grand-total">
                        <h3>Grand Total: ₹{grandTotal}</h3>
                    </div>
                )}

                <button className="continue-btn" onClick={handleContinueShopping}>
                    Continue Shopping
                </button>
            </div>
        </div>
    );
};

export default OrderSuccess;
