import { useState, useContext } from "react";
import { UserContext } from "../../Context/UserContext";

const OtpForm = ({ onSuccess, email }) => {
    const { setUser } = useContext(UserContext);

    const [formData, setFormData] = useState({
        email: email || "",
        otp: "",
    });

    const [fieldErrors, setFieldErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const res = await fetch("https://backend.thedealsmart.ae/api/customer/verify-otp", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (res.ok && data.status) {
                // ✅ user comes from backend
                const userData = data.user;

                // Save in localStorage + context
                localStorage.setItem("user", JSON.stringify(userData));
                setUser(userData);

                // notify other listeners
                window.dispatchEvent(new Event("user-logged-in"));

                setFieldErrors({});
                if (onSuccess) onSuccess(userData); // pass user back if needed
                if (onClose) onClose();
            } else {
                if (data.errors) {
                    setFieldErrors(data.errors);
                } else {
                    setFieldErrors({ general: [data.message || "OTP verification failed."] });
                }
            }
        } catch (error) {
            console.error("OTP verification error:", error);
            setFieldErrors({ general: ["Something went wrong. Please try again."] });
        }
    };

    const errorStyle = { color: "red", fontSize: "14px" };

    return (
        <>
            <h2 className="login-title">Verify OTP</h2>
            <form className="login-form" onSubmit={handleSubmit}>
                {fieldErrors.general && (
                    <div style={errorStyle}>{fieldErrors.general[0]}</div>
                )}

                {/* email is already known from RegisterForm, make it readOnly */}
                <input
                    type="email"
                    name="email"
                    className="login-input"
                    value={formData.email}
                    readOnly
                />

                <input
                    type="text"
                    name="otp"
                    placeholder="Enter OTP"
                    className="login-input"
                    required
                    onChange={handleChange}
                />
                {fieldErrors.otp && <div style={errorStyle}>{fieldErrors.otp[0]}</div>}

                <button type="submit" className="login-button">Verify</button>
            </form>
        </>
    );
};

export default OtpForm;
