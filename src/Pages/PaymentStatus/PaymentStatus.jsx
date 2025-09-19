import { useEffect, useState } from "react";
import "./PaymentStatus.css";

export default function PaymentStatus() {
    const [statusMessage, setStatusMessage] = useState("Checking payment status...");
    const [sessionData, setSessionData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const sessionId = urlParams.get("session_id");

        if (!sessionId) {
            setStatusMessage("⚠️ No session ID found.");
            setIsLoading(false);
            return;
        }

        const checkPayment = async () => {
            try {
                const res = await fetch(`https://backend.thedealsmart.ae/api/check-session?session_id=${sessionId}`);
                const data = await res.json();

                if (!data.success) {
                    setStatusMessage("⚠️ Unable to retrieve payment session.");
                    setIsLoading(false);
                    return;
                }

                setSessionData(data);

                switch (data.payment_status) {
                    case "paid":
                        setStatusMessage("✅ Payment succeeded!");
                        break;
                    case "unpaid":
                        setStatusMessage("❌ Payment failed.");
                        break;
                    case "no_payment_required":
                        setStatusMessage("✅ No payment required.");
                        break;
                    default:
                        setStatusMessage("⏳ Payment is processing...");
                }
            } catch (err) {
                setStatusMessage("⚠️ Error retrieving payment status.");
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        checkPayment();
    }, []);

    const getStatusClass = () => {
        if (statusMessage.includes("✅")) return "status-success";
        if (statusMessage.includes("❌")) return "status-error";
        if (statusMessage.includes("⏳")) return "status-processing";
        if (statusMessage.includes("⚠️")) return "status-warning";
        return "status-default";
    };

    const getStatusIcon = () => {
        if (statusMessage.includes("✅")) {
            return (
                <svg className="status-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            );
        }
        if (statusMessage.includes("❌")) {
            return (
                <svg className="status-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            );
        }
        if (statusMessage.includes("⏳")) {
            return (
                <svg className="status-icon spinning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
            );
        }
        return (
            <svg className="status-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
        );
    };

    return (
        <div className="payment-status-main">
            <div className="payment-status-container">
                {/* Status Header */}
                <div className="status-header">
                    <div className={`status-message ${getStatusClass()} ${isLoading ? 'loading' : 'loaded'} fade-in`}>
                        {getStatusIcon()}
                        <h1>{statusMessage}</h1>
                    </div>
                </div>

                {/* Loading Animation */}
                {isLoading && (
                    <div className="loading-dots">
                        <div className="loading-dot"></div>
                        <div className="loading-dot"></div>
                        <div className="loading-dot"></div>
                    </div>
                )}

                {/* Order Summary */}
                {sessionData && !isLoading && (
                    <div className={`order-summary fade-in`}>
                        {/* Header */}
                        <div className="summary-header">
                            <div className="summary-accent"></div>
                            <h2 className="summary-title">Order Summary</h2>
                        </div>

                        {/* Customer Info */}
                        <div className="customer-info">
                            <div className="customer-details">
                                <svg className="customer-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                                </svg>
                                <span className="customer-label">Customer:</span>
                                <span className="customer-email">{sessionData.customer_email}</span>
                            </div>
                        </div>

                        {/* Line Items */}
                        <div className="line-items">
                            {sessionData.line_items.map((item, idx) => (
                                <div key={idx} className="line-item">
                                    {item.image && (
                                        <div className="item-image-container">
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="item-image"
                                            />
                                            <div className="item-image-overlay"></div>
                                        </div>
                                    )}
                                    <div className="item-details">
                                        <h3 className="item-name">{item.name}</h3>
                                        <p className="item-description">{item.description}</p>
                                        <div className="item-footer">
                                            <div className="quantity-badge">
                                                Qty: {item.quantity}
                                            </div>
                                            <div className="item-price">
                                                {item.price} {item.currency.toUpperCase()}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Total */}
                        <div className="total-section">
                            <div className="total-container">
                                <span className="total-label">Total Amount</span>
                                <span className="total-amount">
                                    {sessionData.line_items.reduce(
                                        (sum, item) => sum + item.price * item.quantity,
                                        0
                                    )} AED
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Actions */}
                <div className="actions">
                    <a href="/" className="action-btn action-btn-secondary">
                        <svg className="btn-icon btn-icon-left" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Back to Home
                    </a>
                    <a href="/payment" className="action-btn action-btn-primary">
                        Try Again
                        <svg className="btn-icon btn-icon-right" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                    </a>
                </div>
            </div>
        </div>
    );
}