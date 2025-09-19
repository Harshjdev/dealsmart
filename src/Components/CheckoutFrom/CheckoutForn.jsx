import { useStripe, useElements, PaymentElement, AddressElement } from "@stripe/react-stripe-js";
import { useState, useEffect } from "react";
import { useLoader } from "../../Context/LoaderContext";
import FullScreenLoader from "../FullScreenLoader/FullScreenLoader";
import "./CheckoutForm.css";

export default function CheckoutForm() {
    const stripe = useStripe();
    const elements = useElements();
    const [isProcessing, setIsProcessing] = useState(false);
    const [message, setMessage] = useState("");

    const [billingData, setBillingData] = useState(null);
    const [shippingData, setShippingData] = useState(null);
    const [sameAsBilling, setSameAsBilling] = useState(true);

    const { loading, setLoading } = useLoader();

    useEffect(() => {
        const init = async () => {
            setLoading(true); // show loader at start

            try {
                const savedAddress = localStorage.getItem("userAddress");
                if (savedAddress) {
                    const data = JSON.parse(savedAddress);

                    let billingAddress;
                    let shippingAddress;
                    let shippingSameAsBilling = true;

                    if (data.address?.billing_address) {
                        billingAddress = data.address.billing_address;
                        shippingAddress = data.address.shipping_address;
                        shippingSameAsBilling = true;
                    } else {
                        billingAddress = {
                            fname: data.bill_fname,
                            lname: data.bill_lname,
                            phone: data.bill_phone,
                            email: data.bill_email,
                            address1: data.bill_address1,
                            address2: data.bill_address2,
                            city: data.bill_city,
                            state: data.bill_state,
                            pin: data.bill_pin,
                            country: data.bill_country,
                        };
                        shippingSameAsBilling = data.shipping_same_as_billing ?? true;

                        if (!shippingSameAsBilling) {
                            shippingAddress = {
                                fname: data.ship_fname,
                                lname: data.ship_lname,
                                phone: data.ship_phone,
                                email: data.ship_email,
                                address1: data.ship_address1,
                                address2: data.ship_address2,
                                city: data.ship_city,
                                state: data.ship_state,
                                pin: data.ship_pin,
                                country: data.ship_country,
                            };
                        }
                    }

                    if (billingAddress) {
                        const billing = {
                            name: `${billingAddress.fname} ${billingAddress.lname}`,
                            phone: billingAddress.phone,
                            email: billingAddress.email,
                            address: {
                                line1: billingAddress.address1 || "",
                                line2: billingAddress.address2 || "",
                                city: billingAddress.city || "",
                                state: billingAddress.state || "",
                                postal_code: billingAddress.pin || "",
                                country: billingAddress.country === "India" ? "IN" : "AE",
                            },
                        };
                        setBillingData(billing);
                        setSameAsBilling(shippingSameAsBilling);

                        if (!shippingSameAsBilling && shippingAddress) {
                            const shipping = {
                                name: `${shippingAddress.fname} ${shippingAddress.lname}`,
                                phone: shippingAddress.phone,
                                email: shippingAddress.email,
                                address: {
                                    line1: shippingAddress.address1 || "",
                                    line2: shippingAddress.address2 || "",
                                    city: shippingAddress.city || "",
                                    state: shippingAddress.state || "",
                                    postal_code: shippingAddress.pin || "",
                                    country: shippingAddress.country === "India" ? "IN" : "AE",
                                },
                            };
                            setShippingData(shipping);
                        } else {
                            setShippingData(billing);
                        }
                    }
                }
            } finally {
                setLoading(false); // hide loader only after all data is set
            }
        };

        init();
    }, [setLoading]);


    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!stripe || !elements) return;

        setIsProcessing(true);
        setLoading(true);

        const { error } = await stripe.confirmPayment({
            elements,
            confirmParams: {
                return_url: window.location.origin + "/payment-status",
            },
        });

        if (error) setMessage(error.message);

        setIsProcessing(false);
        setLoading(false);
    };


    return (
        <form onSubmit={handleSubmit} className="checkout-form">
            {loading && <FullScreenLoader />}
            <h3>Billing Address</h3>
            <AddressElement
                options={{
                    mode: "billing",
                    defaultValues: billingData,
                    fields: { phone: "always" },
                }}
            />

            <div>
                <label>
                    <input
                        type="checkbox"
                        checked={sameAsBilling}
                        onChange={(e) => setSameAsBilling(e.target.checked)}
                    />
                    <span> Shipping address same as billing</span>
                </label>
            </div>

            {!sameAsBilling && (
                <>
                    <h3>Shipping Address</h3>
                    <AddressElement
                        options={{
                            mode: "shipping",
                            defaultValues: shippingData,
                            fields: { phone: "always" },
                        }}
                        key={shippingData?.name}
                    />
                </>
            )}

            <h3>Payment Method</h3>
            <div className="checkout-payment-element">
                <PaymentElement options={{ layout: "tabs" }} />
            </div>

            <button
                type="submit"
                disabled={isProcessing || !stripe || !elements}
                className="checkout-button"
            >
                {isProcessing ? "Processing..." : "Pay Now"}
            </button>

            {message && <div className="payment-message">{message}</div>}
        </form>
    );
}
