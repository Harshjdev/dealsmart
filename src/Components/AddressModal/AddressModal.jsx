import React, { useState, useEffect } from "react";
import "./AddressModal.css";
import { saveUserAddress, updateUserAddress } from "../../store/Services/AllApi";

const AddressModal = ({ onClose, selectedAddress }) => {
    const [billingAddress, setBillingAddress] = useState({
        bill_fname: "", bill_lname: "", bill_phone: "", bill_email: "",
        bill_house_no: "", bill_building_name: "", bill_area: "",
        bill_landmark: "", bill_city: "", bill_pin: "", bill_state: "",
        bill_country: "", bill_address_type: "Normal"
    });


    const [shippingAddress, setShippingAddress] = useState({
        ship_fname: "", ship_lname: "", ship_phone: "", ship_email: "",
        ship_house_no: "", ship_building_name: "", ship_area: "",
        ship_landmark: "", ship_city: "", ship_pin: "",
        ship_state: "", ship_country: "", ship_address_type: "Normal",
        ship_company: ""
    });



    const [shippingSame, setShippingSame] = useState(true);
    const [selectState, setSelectState] = useState([]);
    const [selectBillingCity, setSelectBillingCity] = useState([]);
    const [selectShippingCity, setSelectShippingCity] = useState([]);
    const [selectedBillingStateId, setSelectedBillingStateId] = useState(null);
    const [selectedShippingStateId, setSelectedShippingStateId] = useState(null);

    // Fetch states on mount
    useEffect(() => {
        fetch("https://backend.thedealsmart.ae/api/state-list")
            .then((res) => res.json())
            .then((data) => {
                if (data.status && Array.isArray(data.data)) {
                    setSelectState(data.data);
                }
            })
            .catch((err) => console.error("State fetch error:", err));
    }, []);

    // Populate address when selectedAddress changes
    useEffect(() => {
        if (!selectedAddress) return;

        let currentBillingAddress = {};
        let currentShippingAddress = {};
        let currentIsShippingSame = true;

        // 🟢 Case 1: New flat structure (destination_address_*)
        if (selectedAddress.destination_address_name) {
            const [firstName, ...lastNameParts] = selectedAddress.destination_address_name.split(" ");
            const lastName = lastNameParts.join(" ");

            currentBillingAddress = {
                bill_fname: firstName || "",
                bill_lname: lastName || "",
                bill_phone: selectedAddress.destination_address_mobile_number || "",
                bill_email: selectedAddress.destination_address_email || "",
                bill_house_no: selectedAddress.destination_address_house_no || "",
                bill_building_name: selectedAddress.destination_address_building_name || "",
                bill_area: selectedAddress.destination_address_area || "",
                bill_landmark: selectedAddress.destination_address_landmark || "",
                bill_city: selectedAddress.destination_address_city || "",
                bill_pin: selectedAddress.destination_address_pin || "",
                bill_state: selectedAddress.destination_address_state || "",
                bill_country: selectedAddress.destination_address_country || "UAE",
                bill_address_type: selectedAddress.destination_address_type || "Normal",
            };

            currentShippingAddress = { ...currentBillingAddress };
        }
        // 🟢 Case 2: Old nested structure
        else if (selectedAddress.address?.billing_address) {
            const oldBilling = selectedAddress.address.billing_address || {};
            const oldShipping = selectedAddress.address.shipping_address || {};
            currentIsShippingSame = selectedAddress.shipping_same_as_billing === true;

            currentBillingAddress = {
                bill_fname: oldBilling.fname || "",
                bill_lname: oldBilling.lname || "",
                bill_phone: oldBilling.phone || "",
                bill_email: oldBilling.email || "",
                bill_house_no: oldBilling.house_no || "",
                bill_building_name: oldBilling.building_name || "",
                bill_area: oldBilling.area || "",
                bill_landmark: oldBilling.landmark || "",
                bill_city: oldBilling.city || "",
                bill_pin: oldBilling.pin || "",
                bill_state: oldBilling.state || "",
                bill_country: oldBilling.country || "UAE",
                bill_address_type: oldBilling.address_type || "Normal",
            };

            if (!currentIsShippingSame) {
                currentShippingAddress = {
                    ship_fname: oldShipping.fname || "",
                    ship_lname: oldShipping.lname || "",
                    ship_phone: oldShipping.phone || "",
                    ship_email: oldShipping.email || "",
                    ship_house_no: oldShipping.house_no || "",
                    ship_building_name: oldShipping.building_name || "",
                    ship_area: oldShipping.area || "",
                    ship_landmark: oldShipping.landmark || "",
                    ship_city: oldShipping.city || "",
                    ship_pin: oldShipping.pin || "",
                    ship_state: oldShipping.state || "",
                    ship_country: oldShipping.country || "UAE",
                    ship_address_type: oldShipping.address_type || "Normal",
                    ship_company: oldShipping.company || "",
                };
            } else {
                // If shipping same, copy billing
                currentShippingAddress = {
                    ...currentBillingAddress,
                    ship_fname: currentBillingAddress.bill_fname,
                    ship_lname: currentBillingAddress.bill_lname,
                    ship_phone: currentBillingAddress.bill_phone,
                    ship_email: currentBillingAddress.bill_email,
                    ship_house_no: currentBillingAddress.bill_house_no,
                    ship_building_name: currentBillingAddress.bill_building_name,
                    ship_area: currentBillingAddress.bill_area,
                    ship_landmark: currentBillingAddress.bill_landmark,
                    ship_city: currentBillingAddress.bill_city,
                    ship_pin: currentBillingAddress.bill_pin,
                    ship_state: currentBillingAddress.bill_state,
                    ship_country: currentBillingAddress.bill_country,
                    ship_address_type: currentBillingAddress.bill_address_type,
                    ship_company: "",
                };
            }
        }

        setShippingSame(currentIsShippingSame);
        setBillingAddress(prev => ({ ...prev, ...currentBillingAddress }));
        setShippingAddress(prev => ({ ...prev, ...currentShippingAddress }));

        // Match state IDs for dropdowns
        const matchedBillingState = selectState.find(s => s.state === currentBillingAddress.bill_state);
        setSelectedBillingStateId(matchedBillingState ? matchedBillingState.id : null);

        if (!currentIsShippingSame) {
            const matchedShippingState = selectState.find(s => s.state === currentShippingAddress.ship_state);
            setSelectedShippingStateId(matchedShippingState ? matchedShippingState.id : null);
        } else {
            setSelectedShippingStateId(matchedBillingState ? matchedBillingState.id : null);
        }
    }, [selectedAddress, selectState]);


    // Fetch cities for billing
    useEffect(() => {
        if (selectedBillingStateId) {
            fetch(`https://backend.thedealsmart.ae/api/cities-list?state_id=${selectedBillingStateId}`)
                .then(res => res.json())
                .then(data => {
                    if (data.status && Array.isArray(data.data)) setSelectBillingCity(data.data);
                    else setSelectBillingCity([]); // Clear if no data or status false
                })
                .catch(err => {
                    console.error("Billing City fetch error:", err);
                    setSelectBillingCity([]); // Clear on error
                });
        } else {
            setSelectBillingCity([]); // Clear if no state selected
        }
    }, [selectedBillingStateId]);

    // Fetch cities for shipping if not same as billing
    useEffect(() => {
        if (selectedShippingStateId && !shippingSame) {
            fetch(`https://backend.thedealsmart.ae/api/cities-list?state_id=${selectedShippingStateId}`)
                .then(res => res.json())
                .then(data => {
                    if (data.status && Array.isArray(data.data)) setSelectShippingCity(data.data);
                    else setSelectShippingCity([]); // Clear if no data or status false
                })
                .catch(err => {
                    console.error("Shipping City fetch error:", err);
                    setSelectShippingCity([]); // Clear on error
                });
        } else {
            setSelectShippingCity([]); // Clear if no state selected or shipping is same
        }
    }, [selectedShippingStateId, shippingSame]);

    // Handle billing change
    const handleBillingChange = (e) => {
        const { name, value } = e.target;

        if (name === "bill_state") {
            const selectedOption = e.target.options[e.target.selectedIndex];
            const stateId = selectedOption ? selectedOption.dataset.id : null;
            setSelectedBillingStateId(stateId);
            setBillingAddress(prev => ({ ...prev, bill_state: value, bill_city: "" }));

            if (shippingSame) {
                setSelectedShippingStateId(stateId);
                setShippingAddress(prev => ({ ...prev, ship_state: value, ship_city: "" }));
            }
        } else {
            setBillingAddress(prev => ({ ...prev, [name]: value }));
            if (shippingSame && name.startsWith("bill_")) {
                const shipName = name.replace("bill_", "ship_");
                setShippingAddress(prev => ({ ...prev, [shipName]: value }));
            }
        }
    };

    const handleShippingChange = (e) => {
        const { name, value } = e.target;

        if (name === "ship_state") {
            const selectedOption = e.target.options[e.target.selectedIndex];
            const stateId = selectedOption ? selectedOption.dataset.id : null;
            setSelectedShippingStateId(stateId);
            setShippingAddress(prev => ({ ...prev, ship_state: value, ship_city: "" }));
        } else {
            setShippingAddress(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleCheckboxChange = () => {
        setShippingSame(prev => !prev);

        if (!shippingSame) {
            // Copy billing → shipping
            setShippingAddress(prev => ({
                ...prev,
                ship_fname: billingAddress.bill_fname,
                ship_lname: billingAddress.bill_lname,
                ship_phone: billingAddress.bill_phone,
                ship_email: billingAddress.bill_email,
                ship_house_no: billingAddress.bill_house_no,
                ship_building_name: billingAddress.bill_building_name,
                ship_area: billingAddress.bill_area,
                ship_landmark: billingAddress.bill_landmark,
                ship_city: billingAddress.bill_city,
                ship_pin: billingAddress.bill_pin,
                ship_state: billingAddress.bill_state,
                ship_country: billingAddress.bill_country,
                ship_address_type: billingAddress.bill_address_type,
            }));
            setSelectedShippingStateId(selectedBillingStateId);
        } else {
            // Reset when user unchecks
            setShippingAddress({
                ship_fname: "", ship_lname: "", ship_phone: "", ship_email: "",
                ship_house_no: "", ship_building_name: "", ship_area: "",
                ship_landmark: "", ship_city: "", ship_pin: "",
                ship_state: "", ship_country: "", ship_address_type: "Normal",
                ship_company: ""
            });
            setSelectedShippingStateId(null);
        }
    };



    const transformBillingToPayload = (billing) => ({
        bill_destination_address_name: `${billing.bill_fname} ${billing.bill_lname}`.trim(),
        bill_destination_address_mob_no_country_code: "971",
        bill_destination_address_mobile_number: billing.bill_phone.replace(/^971/, ""), // remove country code if included
        bill_destination_address_house_no: billing.bill_house_no,
        bill_destination_address_building_name: billing.bill_building_name,
        bill_destination_address_area: billing.bill_area,
        bill_destination_address_landmark: billing.bill_landmark,
        bill_destination_address_city: billing.bill_city,
        bill_destination_address_type: billing.bill_address_type,
    });

    const transformShippingToPayload = (shipping) => ({
        ship_destination_address_name: `${shipping.ship_fname} ${shipping.ship_lname}`.trim(),
        ship_destination_address_mob_no_country_code: "971",
        ship_destination_address_mobile_number: shipping.ship_phone.replace(/^971/, ""),
        ship_destination_address_house_no: shipping.ship_house_no,
        ship_destination_address_building_name: shipping.ship_building_name,
        ship_destination_address_area: shipping.ship_area,
        ship_destination_address_landmark: shipping.ship_landmark,
        ship_destination_address_city: shipping.ship_city,
        ship_destination_address_type: shipping.ship_address_type,
    });



    const handleSubmit = async (e) => {
        e.preventDefault();
        const user = JSON.parse(localStorage.getItem("user"));
        if (!user || !user.id) return alert("User not found");

        let payload = {
            user_id: user.id,
            shipping_same_as_billing: shippingSame,
        };

        if (shippingSame) {
            payload = { ...payload, ...transformBillingToPayload(billingAddress) };
        } else {
            payload = {
                ...payload,
                billing_address: transformBillingToPayload(billingAddress),
                shipping_address: transformShippingToPayload(shippingAddress),
            };
        }

        try {
            let response;
            if (selectedAddress?.id) {
                payload.address_id = selectedAddress.id;
                response = await updateUserAddress(payload);
            } else {
                response = await saveUserAddress(payload);
            }

            console.log("Address operation successful:", response);
            alert(selectedAddress?.id ? "Address updated" : "Address saved");
            onClose();
        } catch (err) {
            console.error("Failed to save address:", err);
            alert("Failed to save address. Please try again.");
        }
    };


    console.log(shippingSame, "shippp");

    return (
        <div className="modal-overlay">
            <div className="modal-box">

                <div className="modal-header">
                    <h3>Enter Address</h3>
                    <button className="close-button" onClick={onClose}>×</button>
                </div>
                <form onSubmit={handleSubmit} className="address-form">
                    <h4>Billing Address</h4>
                    <div className="form-row">
                        <div className="form-group">
                            <label>First Name <span className="required">*</span></label>
                            <input
                                type="text"
                                name="bill_fname"
                                value={billingAddress.bill_fname}
                                onChange={handleBillingChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Last Name <span className="required">*</span></label>
                            <input
                                type="text"
                                name="bill_lname"
                                value={billingAddress.bill_lname}
                                onChange={handleBillingChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Phone <span className="required">*</span></label>
                            <input
                                type="text"
                                name="bill_phone"
                                value={billingAddress.bill_phone}
                                onChange={handleBillingChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Email <span className="required">*</span></label>
                            <input
                                type="email"
                                name="bill_email"
                                value={billingAddress.bill_email}
                                onChange={handleBillingChange}
                                required
                            />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>House / Flat No. <span className="required">*</span></label>
                            <input
                                type="text"
                                name="bill_house_no"
                                value={billingAddress.bill_house_no}
                                onChange={handleBillingChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Building Name</label>
                            <input
                                type="text"
                                name="bill_building_name"
                                value={billingAddress.bill_building_name}
                                onChange={handleBillingChange}
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Area</label>
                            <input
                                type="text"
                                name="bill_area"
                                value={billingAddress.bill_area}
                                onChange={handleBillingChange}
                            />
                        </div>
                        <div className="form-group">
                            <label>Landmark</label>
                            <input
                                type="text"
                                name="bill_landmark"
                                value={billingAddress.bill_landmark}
                                onChange={handleBillingChange}
                            />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Address Type</label>
                            <select
                                name="bill_address_type"
                                value={billingAddress.bill_address_type}
                                onChange={handleBillingChange}
                            >
                                <option value="Home">Home</option>
                                <option value="Work">Work</option>
                                <option value="Normal">Normal</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-row">

                        <div className="form-group">
                            <label>State <span className="required">*</span></label>
                            <select
                                name="bill_state"
                                value={billingAddress.bill_state}
                                onChange={handleBillingChange}
                                required
                                className="selectstate"
                            >
                                <option value="">Select State</option>
                                {selectState.map((state) => (
                                    <option
                                        key={state.id}
                                        value={state.state}
                                        data-id={state.id}
                                    >
                                        {state.state}
                                    </option>
                                ))}
                            </select>

                        </div>
                        <div className="form-group">
                            <label>City <span className="required">*</span></label>
                            <select
                                name="bill_city"
                                value={billingAddress.bill_city}
                                onChange={handleBillingChange}
                                required
                                className="selectstate"
                            >
                                <option value="">Select City</option>
                                {selectBillingCity.map((city) => ( // Use selectBillingCity here
                                    <option key={city.id} value={city.city}>
                                        {city.city}
                                    </option>
                                ))}
                            </select>
                        </div>

                    </div>


                    <div className="form-row">
                        <div className="form-group">
                            <label>Pincode <span className="required">*</span></label>
                            <input
                                type="text"
                                name="bill_pin"
                                value={billingAddress.bill_pin}
                                onChange={handleBillingChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Country <span className="required">*</span></label>
                            <input
                                type="text"
                                name="bill_country"
                                value={billingAddress.bill_country}
                                onChange={handleBillingChange}
                                required
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: "20px" }}>
                        <label>
                            <input
                                type="checkbox"
                                checked={shippingSame}
                                onChange={handleCheckboxChange}
                            />
                            Shipping address same as billing
                        </label>
                    </div>


                    {!shippingSame && (
                        <>
                            <h4>Shipping Address</h4>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>First Name</label>
                                    <input
                                        type="text"
                                        name="ship_fname"
                                        value={shippingAddress.ship_fname}
                                        onChange={handleShippingChange}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Last Name</label>
                                    <input
                                        type="text"
                                        name="ship_lname"
                                        value={shippingAddress.ship_lname}
                                        onChange={handleShippingChange}
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Phone</label>
                                    <input
                                        type="text"
                                        name="ship_phone"
                                        value={shippingAddress.ship_phone}
                                        onChange={handleShippingChange}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Email</label>
                                    <input
                                        type="email"
                                        name="ship_email"
                                        value={shippingAddress.ship_email}
                                        onChange={handleShippingChange}
                                    />
                                </div>
                            </div>



                            <div className="form-row">
                                <div className="form-group">
                                    <label>House / Flat No.</label>
                                    <input
                                        type="text"
                                        name="ship_house_no"
                                        value={shippingAddress.ship_house_no}
                                        onChange={handleShippingChange}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Building Name</label>
                                    <input
                                        type="text"
                                        name="ship_building_name"
                                        value={shippingAddress.ship_building_name}
                                        onChange={handleShippingChange}
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Area</label>
                                    <input
                                        type="text"
                                        name="ship_area"
                                        value={shippingAddress.ship_area}
                                        onChange={handleShippingChange}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Landmark</label>
                                    <input
                                        type="text"
                                        name="ship_landmark"
                                        value={shippingAddress.ship_landmark}
                                        onChange={handleShippingChange}
                                    />
                                </div>
                            </div>

                            <div className="form-row">

                                <div className="form-group">
                                    <label>State <span className="required">*</span></label>
                                    <select
                                        name="ship_state"
                                        value={shippingAddress.ship_state}
                                        onChange={handleShippingChange}
                                        required
                                        className="selectstate"
                                    >
                                        <option value="">Select State</option>
                                        {selectState.map((state) => (
                                            <option
                                                key={state.id}
                                                value={state.state}
                                                data-id={state.id}
                                            >
                                                {state.state}
                                            </option>
                                        ))}
                                    </select>

                                </div>
                                <div className="form-group">
                                    <label>City <span className="required">*</span></label>
                                    <select
                                        name="ship_city"
                                        value={shippingAddress.ship_city}
                                        onChange={handleShippingChange}
                                        required
                                        className="selectstate"
                                    >
                                        <option value="">Select City</option>
                                        {selectShippingCity.map((city) => ( // Use selectShippingCity here
                                            <option key={city.id} value={city.city}>
                                                {city.city}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Pincode</label>
                                    <input
                                        type="text"
                                        name="ship_pin"
                                        value={shippingAddress.ship_pin}
                                        onChange={handleShippingChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Country</label>
                                    <input
                                        type="text"
                                        name="ship_country"
                                        value={shippingAddress.ship_country}
                                        onChange={handleShippingChange}
                                    />
                                </div>
                            </div>

                        </>
                    )}

                    <div className="save-btn-group">
                        <button type="submit" className="save-button">Save Address</button>
                    </div>
                </form>
            </div >
        </div >
    );
};

export default AddressModal;