import { useEffect, useState } from "react";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import CheckoutForm from "../../Components/CheckoutFrom/CheckoutForn";
import FullScreenLoader from "../../Components/FullScreenLoader/FullScreenLoader";
import "./Payment.css";

const stripePromise = loadStripe(
    "pk_test_51Ove17SGD1dcu6FFQSA4NultfDIyIFJa3jwuqSwdwD1HuU3yVwGbQl5gQxBO16XsyAAhxobQ1sPOLN8ErZdeIHsd00fYpEmSIW"
);

export default function Payment() {
    const [clientSecret, setClientSecret] = useState("");

    useEffect(() => {
        fetch("https://backend.thedealsmart.ae/api/create-payment-intent", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ amount: 2000, email: "john@example.com" }),
        })
            .then((res) => res.json())
            .then((data) => setClientSecret(data.clientSecret))
            .catch((err) => console.error(err));
    }, []);

    if (!clientSecret) return <FullScreenLoader />;

    const appearance = { theme: "stripe" };

    return (
        <div className="payment-wrapper">
            <div className="payment-container">
                <h2 className="payment-title">Complete Your Payment</h2>
                <Elements stripe={stripePromise} options={{ clientSecret, appearance }}>
                    <CheckoutForm />
                </Elements>
            </div>
        </div>
    );
}
