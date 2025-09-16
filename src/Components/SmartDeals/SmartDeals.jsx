import React from "react";
import { FaLock, FaCrown, FaGem, FaTruck, FaGift, FaTags, FaChartBar, FaHandshake, FaEnvelope, FaBrain, FaBirthdayCake, FaBolt, FaShoppingCart, FaPhone, FaBox } from "react-icons/fa";
import "./SmartDeals.css";

export default function SmartDeals() {
    return (
        <div className="plans-container">
            <h1 className="title"><FaLock /> Exclusive Subscription Plans – Unlock the Power of Premium Access</h1>
            <p className="intro">
                Welcome to the future of electronics shopping! At <strong>Deals Mart</strong>, we don’t just sell devices – we deliver exclusive benefits, VIP perks, and unbeatable value with our subscription plans.
            </p>
            <h2 className="subtitle">Choose the plan that fits you best and experience a whole new level of shopping.</h2>

            {/* GOLD MEMBERSHIP */}
            <div className="plan gold">
                <h3><FaCrown /> GOLD MEMBERSHIP</h3>
                <p className="pricesmart">Monthly: AED 19 | Yearly: AED 199</p>
                <p className="description">Perfect for smart shoppers who want early access and exclusive deals.</p>
                <ul>
                    <li>🔓 Early access to new stock and hot deals (24 hours before public release)</li>
                    <li><FaTags /> Exclusive Gold-only discounts on selected products</li>
                    <li><FaGift /> One free accessory every 3 months (up to AED 25 value)</li>
                    <li><FaBox /> Priority order processing</li>
                    <li><FaPhone /> Dedicated customer support line</li>
                </ul>
            </div>

            {/* PLATINUM MEMBERSHIP */}
            <div className="plan platinum">
                <h3><FaGem /> PLATINUM MEMBERSHIP</h3>
                <p className="pricesmart">Monthly: AED 29 | Yearly: AED 299</p>
                <p className="description">Tailored for tech lovers and resellers who demand the very best.</p>
                <ul>
                    <li>All Gold benefits, plus:</li>
                    <li><FaTruck /> Free delivery on all orders (UAE only)</li>
                    <li><FaGift /> Monthly gift: Surprise product or accessory worth up to AED 50</li>
                    <li><FaTags /> Platinum-exclusive flash sales and coupons</li>
                    <li><FaChartBar /> Access to wholesale rates on selected items</li>
                    <li><FaHandshake /> Early-bird access to limited edition launches (48 hours before public)</li>
                </ul>
            </div>

            {/* FREE PERKS */}
            <div className="perks">
                <h3><FaGift /> Free Perks for All Subscribers:</h3>
                <ul>
                    <li><FaEnvelope /> Members-only newsletter with insider tips and first-look deals</li>
                    <li><FaBrain /> Access to exclusive video reviews and tech tutorials</li>
                    <li><FaBirthdayCake /> Birthday gift or discount coupon every year</li>
                </ul>
            </div>

            {/* WHY SUBSCRIBE */}
            <div className="why">
                <h3><FaBolt /> Why Subscribe?</h3>
                <p>
                    Because in today’s fast-moving tech world, getting access before others can mean better deals, faster delivery, and a smarter investment. Whether you’re a casual buyer or a serious reseller – our subscription plans give you an edge.
                </p>
                <button className="join-btn"><FaShoppingCart /> Join Now</button>
            </div>
        </div>
    );
}
