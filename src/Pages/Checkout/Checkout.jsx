import "./Checkout.css";
import { useCart } from "../../Context/CartContext";
import { useState, useMemo, useEffect } from "react";
import AddressModal from "../../Components/AddressModal/AddressModal";
import { useNavigate, useLocation } from "react-router-dom";
import { getUserAddress, editUserAddress } from "../../store/Services/AllApi";
import { FaPhone } from "react-icons/fa6";
import { IoMdMail } from "react-icons/io";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";


const Checkout = () => {
    const { cartItems, subtotal, shipping, discount, finalTotal } = useCart();
    const navigate = useNavigate();
    const location = useLocation();
    const [addressList, setAddressList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [expandedTitles, setExpandedTitles] = useState({});
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [selectedAddressId, setSelectedAddressId] = useState(null);
    const [selectedAddressData, setSelectedAddressData] = useState(null);
    const [selectedPayment, setSelectedPayment] = useState(null);
    const buyNowProduct = location.state?.buyNowProduct || null;
    const isBuyNow = !!buyNowProduct;
    const [shippingSame, setShippingSame] = useState(true);


    const toggleTitle = (index) => {
        setExpandedTitles((prev) => ({
            ...prev,
            [index]: !prev[index],
        }));
    };

    console.log(cartItems[0]?.selectedVariantInfo, "incheck")

    const productsToRender = isBuyNow ? [buyNowProduct] : cartItems;
    const storedItems = cartItems[0]?.selectedVariantInfo;

    const buyNowSubtotal = useMemo(() => {
        return buyNowProduct ? buyNowProduct.final_price * buyNowProduct.quantity : 0;
    }, [buyNowProduct]);


    const buyNowTotal = useMemo(() => buyNowSubtotal[buyNowSubtotal]);

    const buyNowDiscountedTotal = useMemo(() => buyNowTotal);

    console.log(buyNowDiscountedTotal, "buynow")
    const getShortTitle = (title) => {
        const words = title.split(" ");
        return words.length <= 9 ? title : words.slice(0, 9).join(" ") + "...";
    };

    const handleLogoClick = () => {
        navigate('/');
    };

    const handleUseAddress = (addressItem) => {
        setSelectedAddressId(addressItem.id);
        setSelectedAddressData(addressItem);
        const shippingSameAsBilling = addressItem.shipping_same_as_billing === true;
        setShippingSame(shippingSameAsBilling);
        const billing = {
            name: addressItem.address?.billing_address?.bill_destination_address_name || "",
            phone: addressItem.address?.billing_address?.bill_destination_address_mobile_number || "",
            phone_code: addressItem.address?.billing_address?.bill_destination_address_mob_no_country_code || "",
            email: addressItem.address?.billing_address?.bill_destination_address_email || "",
            house_no: addressItem.address?.billing_address?.bill_destination_address_house_no || "",
            building_name: addressItem.address?.billing_address?.bill_destination_address_building_name || "",
            area: addressItem.address?.billing_address?.bill_destination_address_area || "",
            landmark: addressItem.address?.billing_address?.bill_destination_address_landmark || "",
            city: addressItem.address?.billing_address?.bill_destination_address_city || "",
            state: addressItem.address?.billing_address?.bill_destination_address_state || "",
            pin: addressItem.address?.billing_address?.bill_destination_address_pin || "",
            country: addressItem.address?.billing_address?.bill_destination_address_country || "",
            type: addressItem.address?.billing_address?.bill_destination_address_type || "",
        };
        let shipping;
        if (shippingSameAsBilling) {
            shipping = { ...billing };
        } else {
            shipping = {
                name: addressItem.address?.shipping_address?.ship_destination_address_name || "",
                phone: addressItem.address?.shipping_address?.ship_destination_address_mobile_number || "",
                phone_code: addressItem.address?.shipping_address?.ship_destination_address_mob_no_country_code || "",
                email: addressItem.address?.shipping_address?.ship_destination_address_email || "",
                house_no: addressItem.address?.shipping_address?.ship_destination_address_house_no || "",
                building_name: addressItem.address?.shipping_address?.ship_destination_address_building_name || "",
                area: addressItem.address?.shipping_address?.ship_destination_address_area || "",
                landmark: addressItem.address?.shipping_address?.ship_destination_address_landmark || "",
                city: addressItem.address?.shipping_address?.ship_destination_address_city || "",
                state: addressItem.address?.shipping_address?.ship_destination_address_state || "",
                pin: addressItem.address?.shipping_address?.ship_destination_address_pin || "",
                country: addressItem.address?.shipping_address?.ship_destination_address_country || "",
                type: addressItem.address?.shipping_address?.ship_destination_address_type || "",
            };
        }

        const userAddress = {
            billing,
            shipping,
            shipping_same_as_billing: shippingSameAsBilling,
        };

        localStorage.setItem("userAddress", JSON.stringify(userAddress));
        console.log("✅ Saved to localStorage:", userAddress);
        console.log(shipping, "sssssss")
    };



    console.log(productsToRender, "render");




    const navtoPayment = async () => {
        try {
            const payload = {
                items: productsToRender.map(p => ({
                    name: p.title,
                    description: p.title,
                    price: p.final_price || p.price,
                    quantity: p.quantity,
                    image_url: p.feature_image_url || null,
                })),
                email: selectedAddressData?.address?.billing_address?.email,
                origin: window.location.origin,
                order_id: "ORD" + Date.now(),
                user_id: "10",
            };

            const res = await fetch("https://backend.thedealsmart.ae/api/create-checkout-session", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (data.url) {
                toast.success("Redirecting to payment...");
                window.location.href = data.url;
            } else {
                toast.error(data.message || "Stripe session error!");
                console.error("Stripe session error:", data.error);
            }
        } catch (error) {
            toast.error("Error creating Stripe session!");
            console.error("Error creating Stripe session:", error);
        }
    };

    const placeOrderCOD = async () => {
        if (!selectedAddressData) {
            alert("Please select an address before placing the order.");
            return;
        }

        if (!productsToRender || productsToRender.length === 0) {
            alert("No products to place order.");
            return;
        }

        try {
            // 🟢 Group products by vendor
            const productsByVendor = productsToRender.reduce((acc, product) => {
                if (product?.vendor_id) {
                    if (!acc[product.vendor_id]) acc[product.vendor_id] = [];
                    acc[product.vendor_id].push(product);
                }
                return acc;
            }, {});

            const billingAddress = selectedAddressData?.address?.billing_address || {};
            const shippingRaw = selectedAddressData?.address?.shipping_address || {};
            const shippingSame = selectedAddressData.shipping_same_as_billing;

            // 🔹 Normalize shipping address
            const normalizeShippingAddress = (billing, shipping, shippingSame) => {
                if (shippingSame || !shipping) {
                    return {
                        ship_destination_address_house_no: billing.bill_destination_address_house_no,
                        ship_destination_address_building_name: billing.bill_destination_address_building_name,
                        ship_destination_address_area: billing.bill_destination_address_area,
                        ship_destination_address_landmark: billing.bill_destination_address_landmark,
                        ship_destination_address_city: billing.bill_destination_address_city,
                        ship_destination_address_state: billing.bill_destination_address_state,
                        ship_destination_address_pin: billing.bill_destination_address_pin,
                        ship_destination_address_country: billing.bill_destination_address_country,
                        ship_destination_address_name: billing.bill_destination_address_name,
                        ship_destination_address_mobile_number: billing.bill_destination_address_mobile_number,
                        ship_destination_address_mob_no_country_code: billing.bill_destination_address_mob_no_country_code,
                        ship_destination_address_email: billing.bill_destination_address_email,
                        ship_destination_address_type: billing.bill_destination_address_type
                    };
                }
                return {
                    ship_destination_address_house_no: shipping.ship_destination_address_house_no || shipping.bill_destination_address_house_no,
                    ship_destination_address_building_name: shipping.ship_destination_address_building_name || shipping.bill_destination_address_building_name,
                    ship_destination_address_area: shipping.ship_destination_address_area || shipping.bill_destination_address_area,
                    ship_destination_address_landmark: shipping.ship_destination_address_landmark || shipping.bill_destination_address_landmark,
                    ship_destination_address_city: shipping.ship_destination_address_city || shipping.bill_destination_address_city,
                    ship_destination_address_state: shipping.ship_destination_address_state || shipping.bill_destination_address_state,
                    ship_destination_address_pin: shipping.ship_destination_address_pin || shipping.bill_destination_address_pin,
                    ship_destination_address_country: shipping.ship_destination_address_country || shipping.bill_destination_address_country,
                    ship_destination_address_name: shipping.ship_destination_address_name || shipping.bill_destination_address_name,
                    ship_destination_address_mobile_number: shipping.ship_destination_address_mobile_number || shipping.bill_destination_address_mobile_number,
                    ship_destination_address_mob_no_country_code: shipping.ship_destination_address_mob_no_country_code || shipping.bill_destination_address_mob_no_country_code,
                    ship_destination_address_email: shipping.ship_destination_address_email || shipping.bill_destination_address_email,
                    ship_destination_address_type: shipping.ship_destination_address_type || shipping.bill_destination_address_type
                };
            };

            const shippingAddress = normalizeShippingAddress(billingAddress, shippingRaw, shippingSame);

            const formatAddressString = (addr, prefix) => {
                if (!addr) return "";
                return [
                    addr[`${prefix}_destination_address_house_no`],
                    addr[`${prefix}_destination_address_building_name`],
                    addr[`${prefix}_destination_address_area`],
                    addr[`${prefix}_destination_address_landmark`],
                    addr[`${prefix}_destination_address_city`],
                    addr[`${prefix}_destination_address_state`],
                    addr[`${prefix}_destination_address_pin`],
                    addr[`${prefix}_destination_address_country`],
                ].filter(Boolean).join(", ");
            };

            const normalizeCity = (city) => {
                if (!city) return "";
                const c = city.toLowerCase();
                if (c.includes("dubai")) return "Dubai";
                return city;
            };

            // 🟢 Create one order per vendor
            const orderPromises = Object.entries(productsByVendor).map(async ([vendorId, products]) => {
                const items = products.map((item) => ({
                    product_id: item.id,
                    quantity: item.quantity,
                    price: item.final_price || item.price,
                    cart_data: item.selectedVariantInfo || { color: "", size: "", description: item.name || "Product" },
                    weight: Math.max(1, Math.round(item.weight || 1)),
                }));

                const orderPayload = {
                    user_id: 1,
                    vendor_id: parseInt(vendorId),
                    order_id: "ORDER" + Date.now() + Math.floor(Math.random() * 1000),
                    items,
                    billing_address: formatAddressString(billingAddress, "bill"),
                    shipping_address: formatAddressString(shippingAddress, "ship"),
                    payment_method: "cod",
                };

                console.log("📦 Sending order payload:", orderPayload);

                const res = await fetch("https://backend.thedealsmart.ae/api/place-order", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(orderPayload),
                });

                const data = await res.json();
                if (!res.ok) console.error(`❌ Order failed for vendor ${vendorId}`, data);

                return { ...data, orderPayload };
            });

            const allOrders = (await Promise.all(orderPromises)).filter(Boolean);
            console.log("✅ All orders placed:", allOrders);

            if (allOrders.length > 0) {
                // 🟢 Create logistics orders for each vendor
                const createOrderPromises = allOrders.map(async (order) => {
                    const totalWeight = order.orderPayload.items.reduce((sum, item) => sum + item.weight * item.quantity, 0);
                    const description = productsToRender
                        .filter((p) => order.orderPayload.items.some((i) => i.product_id === p.id))
                        .map((p) => p.title || "Product")
                        .join(", ");

                    const consignmentPayload = {
                        consignments: [
                            {
                                delivery_type: "Next Day",
                                load_type: "Non-document",
                                consignment_type: "FORWARD",
                                description: description || "Products",
                                weight: totalWeight || 1,
                                payment_type: "COD",
                                cod_amount: order.orderPayload.items.reduce((sum, item) => sum + item.price * item.quantity, 0).toString(),
                                num_pieces: order.orderPayload.items.length,
                                customer_reference_number: order.orderPayload.order_id,

                                origin_address_name: "Nihil",
                                origin_address_mob_no_country_code: "971",
                                origin_address_mobile_number: "5650121878",
                                origin_address_house_no: "23",
                                origin_address_building_name: "Test",
                                origin_address_area: "ok",
                                origin_address_landmark: "okok",
                                origin_address_city: "Dubai",
                                origin_address_type: "Normal",

                                destination_address_name: shippingAddress.ship_destination_address_name,
                                destination_address_mob_no_country_code: shippingAddress.ship_destination_address_mob_no_country_code,
                                destination_address_mobile_number: shippingAddress.ship_destination_address_mobile_number,
                                destination_address_house_no: shippingAddress.ship_destination_address_house_no,
                                destination_address_building_name: shippingAddress.ship_destination_address_building_name,
                                destination_address_area: shippingAddress.ship_destination_address_area,
                                destination_address_landmark: shippingAddress.ship_destination_address_landmark,
                                destination_address_city: normalizeCity(shippingAddress.ship_destination_address_city),
                                destination_address_type: shippingAddress.ship_destination_address_type || "Normal",
                                pickup_date: "2025-09-26",
                            },
                        ],
                    };

                    const res = await fetch("https://backend.thedealsmart.ae/api/create-order", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(consignmentPayload),
                    });

                    const data = await res.json();
                    if (!res.ok) console.error("❌ Create order API failed:", data);
                    console.log("🚀 Logistics order created:", data);
                    return data;
                });

                await Promise.all(createOrderPromises);
                navigate("/order-success", { state: { orders: allOrders } });
            } else {
                alert("No orders were successfully placed.");
            }
        } catch (error) {
            console.error("🔥 Error placing COD orders:", error);
            alert("Something went wrong while placing the orders.");
        }
    };





    const handleProceedToPayment = () => {
        if (selectedPayment === "COD") {
            placeOrderCOD();
        } else {
            navtoPayment();
        }
    };





    // Re-fetch addresses whenever the modal is closed to ensure the list is up-to-date
    useEffect(() => {
        if (showModal) return; // Don't refetch while modal is open

        const userData = localStorage.getItem("user");
        let user = userData ? JSON.parse(userData) : null;

        // 🔑 Ensure user_id always exists (fallback to id if missing)
        if (user && !user.user_id && user.id) {
            user = { ...user, user_id: user.id };
            localStorage.setItem("user", JSON.stringify(user));
        }

        const user_id = user?.user_id;

        if (user_id) {
            setLoading(true);
            getUserAddress({ user_id })
                .then((res) => {
                    const addresses = res?.data?.addresses || [];
                    setAddressList(addresses);
                    console.log("Refetched addresses:", addresses);

                    // If there's a selected address, re-apply it after refetch
                    // This ensures the local storage is updated if an address was edited
                    if (selectedAddressId) {
                        const currentSelected = addresses.find(addr => addr.id === selectedAddressId);
                        if (currentSelected) {
                            handleUseAddress(currentSelected); // Re-save to localStorage
                        } else {
                            // If selected address was deleted or no longer exists, clear it
                            setSelectedAddressId(null);
                            setSelectedAddressData(null);
                            localStorage.removeItem("userAddress");
                        }
                    } else if (addresses.length > 0 && !localStorage.getItem("userAddress")) {
                        // Optionally, select the first address if nothing is selected and there are addresses
                        handleUseAddress(addresses[0]);
                    }
                })
                .catch((err) => {
                    console.error("Failed to fetch addresses", err);
                })
                .finally(() => {
                    setLoading(false);
                });
        } else {
            console.warn("No user_id found in localStorage");
            setLoading(false);
        }
    }, [showModal, selectedAddressId]); // Added selectedAddressId to dependencies to trigger re-save

    // 🟢 Effect to load initial address if available from localStorage on mount
    useEffect(() => {
        const storedAddress = localStorage.getItem("userAddress");
        if (storedAddress) {
            try {
                const parsedAddress = JSON.parse(storedAddress);

                if (addressList.length > 0) {
                    const matchedAddress = addressList.find(addr =>
                        addr.address?.billing_address?.bill_destination_address_name === parsedAddress.billing.name &&
                        addr.address?.billing_address?.bill_destination_address_pin === parsedAddress.billing.pin
                    );

                    if (matchedAddress) {
                        setSelectedAddressId(matchedAddress.id);
                        setSelectedAddressData(matchedAddress);
                        setShippingSame(parsedAddress.shipping_same_as_billing);
                    }
                }
            } catch (e) {
                console.error("Error parsing stored userAddress from localStorage:", e);
                localStorage.removeItem("userAddress"); // Clear invalid data
            }
        }
    }, [addressList]);



    console.log(finalTotal, "final")
    console.log(addressList, "adddddd")


    return (
        <div className="checkout-wrapper">
            {showModal && (
                <AddressModal
                    onClose={() => setShowModal(false)}
                    selectedAddress={selectedAddress}
                    // Pass the setSelectedAddressId and setSelectedAddressData to update parent state
                    onAddressSaved={(newAddressItem) => {
                        // After saving/updating, select this new/updated address
                        setSelectedAddressId(newAddressItem.id);
                        setSelectedAddressData(newAddressItem);
                        handleUseAddress(newAddressItem); // Update localStorage with the new item
                        setShowModal(false); // Close modal
                    }}
                />
            )}

            <div className="checkout-container">
                <div className="checkout-left">
                    {/* Progress Steps */}
                    <div className="step-progress">
                        <div className="step-labels">
                            <span className="step-text active">Address</span>
                            <span className="step-text">Payment</span>
                        </div>
                        <div className="progress-line">
                            <div className="line-fill"></div>
                            <div className="step-circle"></div>
                        </div>
                    </div>
                    {/* Saved Address */}
                    <div className="card-box">
                        <div className="card-title">Saved Address</div>
                        <div className="address-list">
                            {loading ? (
                                <p>Loading addresses...</p>
                            ) : addressList.length > 0 ? (
                                addressList.map((item) => {
                                    const billing = item.address?.billing_address;
                                    const isSelected = selectedAddressId === item.id;

                                    return (
                                        <div className={`address-item ${isSelected ? "selected" : ""}`} key={item.id}>
                                            <label className="radio-label">
                                                <input
                                                    type="radio"
                                                    name="selectedAddress"
                                                    value={item.id}
                                                    checked={isSelected}
                                                    onChange={() => handleUseAddress(item)}
                                                />
                                                <span>
                                                    {billing?.bill_destination_address_name},
                                                    {billing?.bill_destination_address_house_no} {billing?.bill_destination_address_building_name},
                                                    {billing?.bill_destination_address_area},
                                                    {billing?.bill_destination_address_city},
                                                    {billing?.bill_destination_address_state} - {billing?.bill_destination_address_pin},
                                                    {billing?.bill_destination_address_country}
                                                    <br />
                                                    <FaPhone className="phoneicon" />
                                                    +{billing?.bill_destination_address_mob_no_country_code} {billing?.bill_destination_address_mobile_number}
                                                    | <IoMdMail className="mailicon" /> {billing?.bill_destination_address_email}
                                                </span>

                                            </label>

                                            <span
                                                className="edit-icon"
                                                onClick={async () => {
                                                    try {
                                                        setSelectedAddress(item);
                                                        setShowModal(true);
                                                    } catch (error) {
                                                        console.error("Edit API exception:", error);
                                                    }
                                                }}
                                            >
                                                ✎
                                            </span>
                                        </div>
                                    );
                                })
                            ) : (
                                <p>No saved addresses found.</p>
                            )}
                            <div
                                className="add-address"
                                onClick={() => {
                                    setSelectedAddress(null);
                                    setShowModal(true);
                                }}
                            >
                                + Add Address
                            </div>
                        </div>
                    </div>
                    {selectedAddressData && (
                        <div className="card-box selected-address-box">
                            <div className="card-title">Delivery Address</div>
                            <div className="address-item selected">
                                <span>
                                    {selectedAddressData.address?.billing_address?.bill_destination_address_name},{" "}
                                    {selectedAddressData.address?.billing_address?.bill_destination_address_house_no},{" "}
                                    {selectedAddressData.address?.billing_address?.bill_destination_address_building_name},{" "}
                                    {selectedAddressData.address?.billing_address?.bill_destination_address_area},{" "}
                                    {selectedAddressData.address?.billing_address?.bill_destination_address_landmark},{" "}
                                    {selectedAddressData.address?.billing_address?.bill_destination_address_city},{" "}
                                    {selectedAddressData.address?.billing_address?.bill_destination_address_state} -{" "}
                                    {selectedAddressData.address?.billing_address?.bill_destination_address_pin},{" "}
                                    {selectedAddressData.address?.billing_address?.bill_destination_address_country}
                                    <br />
                                </span>
                            </div>
                            <span className="phonemaildiv">
                                <FaPhone className="phoneicon" />{" "}
                                +{selectedAddressData.address?.billing_address?.bill_destination_address_mob_no_country_code}{" "}
                                {selectedAddressData.address?.billing_address?.bill_destination_address_mobile_number}
                                <IoMdMail className="mailicon" />{" "}
                                {selectedAddressData.address?.billing_address?.bill_destination_address_email}
                            </span>
                        </div>
                    )}





                    {/* Order Summary */}
                    <div className="card-box">
                        <div className="card-title">Order Summary</div>
                        {productsToRender.length > 0 ? (
                            <div className="checkout-products">
                                {productsToRender.map((item, index) => {
                                    const fullTitle = item.title;
                                    const shortTitle = getShortTitle(item.title);
                                    const isExpanded = expandedTitles[index];

                                    return (
                                        <div className="checkout-product-item" key={index}>
                                            <img
                                                src={item.feature_image_url}
                                                alt={item.title}
                                                className="checkout-product-img"
                                            />
                                            <div className="checkout-product-details">
                                                <div className="checkout-product-title">
                                                    {isExpanded ? fullTitle : shortTitle}
                                                    {fullTitle.split(" ").length > 9 && (
                                                        <span
                                                            className="read-more"
                                                            onClick={() => toggleTitle(index)}
                                                        >
                                                            {isExpanded ? " Show less" : " Read more"}
                                                        </span>
                                                    )}
                                                </div>

                                                {item.selectedVariantInfo && (
                                                    <div className="checkout-item-variants">
                                                        {Object.entries(item.selectedVariantInfo).map(([name, value]) => (
                                                            <p key={name} className="variant-detail">
                                                                <strong>{name}:</strong> {value}
                                                            </p>
                                                        ))}
                                                    </div>
                                                )}

                                                <div className="checkout-price-info">
                                                    <span className="original-price">₹{item.price}</span>
                                                    <span className="final-price">₹{item.final_price}</span>
                                                    <span className="checkout-discount">{item.discount}% Off</span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <p>No items in cart.</p>
                        )}
                    </div>

                    <div className="card-box">
                        <div className="card-title">Payment Details</div>
                        <div className="payment-options">
                            <label>
                                <input
                                    type="radio"
                                    name="payment"
                                    value="Card"
                                    checked={selectedPayment === "Card"}
                                    onChange={(e) => setSelectedPayment(e.target.value)}
                                /> Online Payment
                            </label>
                            <label>
                                <input
                                    type="radio"
                                    name="payment"
                                    value="COD"
                                    checked={selectedPayment === "COD"}
                                    onChange={(e) => setSelectedPayment(e.target.value)}
                                /> Cash on Delivery
                            </label>
                        </div>

                    </div>
                </div>

                {/* Payment Summary Right */}
                <div className="checkout-right">
                    <div className="payment-summary">
                        <h3>Payment Summary</h3>
                        <p className="products-note">
                            Your shopping cart contains {productsToRender.length} {productsToRender.length === 1 ? "product" : "products"}
                        </p>

                        {/* Summary Rows */}
                        <div className="summary-row">
                            <span>Subtotal Amount</span>
                            <span>₹ {isBuyNow ? buyNowSubtotal.toFixed(2) : subtotal.toFixed(2)}</span>
                        </div>
                        <div className="summary-row">
                            <span>Shipping Payment</span>
                            <span>Free</span>
                        </div>
                        <div className="summary-row total">
                            <span>Total Payment</span>
                            <span>₹ {isBuyNow ? buyNowDiscountedTotal.toFixed(2) : finalTotal.toFixed(2)}</span>
                        </div>
                        {discount > 0 && (
                            <p className="discount-applied">Discount applied: ₹{discount.toFixed(2)}</p>
                        )}

                        <button className="place-order-btn" onClick={handleProceedToPayment}>
                            {selectedPayment === "COD" ? "Place Order" : "Pay Now"}
                        </button>


                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;