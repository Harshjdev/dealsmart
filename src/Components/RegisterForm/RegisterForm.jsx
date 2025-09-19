import { useState, useContext } from "react";
import OtpForm from "../OtpForm/OtpForm";
import { UserContext } from "../../Context/UserContext";

const RegisterForm = ({ onLoginSuccess }) => {
    const { setUser } = useContext(UserContext);

    const [formData, setFormData] = useState({
        fname: "",
        lname: "",
        email: "",
        phone_no: "",
    });

    const [fieldErrors, setFieldErrors] = useState({});
    const [showOtpForm, setShowOtpForm] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const res = await fetch("https://backend.thedealsmart.ae/api/customer-register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-Register-Key": "super-secret-register-key",
                },
                body: JSON.stringify(formData), // ✅ send all fields
            });

            const data = await res.json();

            if (res.ok) {
                setFieldErrors({});
                setShowOtpForm(true); // ✅ move to OTP step
            } else {
                if (data.errors) {
                    setFieldErrors(data.errors);
                } else {
                    setFieldErrors({ general: [data.message || "Registration failed."] });
                }
            }
        } catch (error) {
            console.error("Registration error:", error);
            setFieldErrors({ general: ["Something went wrong. Please try again."] });
        }
    };

    const errorStyle = { color: "red", fontSize: "14px" };

    const handleOtpSuccess = (userData) => {
        localStorage.setItem("user", JSON.stringify(userData));
        setUser(userData);

        if (onLoginSuccess) {
            onLoginSuccess(userData);
        }
    };

    return (
        <>
            {!showOtpForm ? (
                <>
                    <h2 className="login-title">Register</h2>
                    <form className="login-form" onSubmit={handleSubmit}>
                        {fieldErrors.general && (
                            <div style={errorStyle}>{fieldErrors.general[0]}</div>
                        )}

                        <input
                            type="text"
                            name="fname"
                            placeholder="First Name"
                            className="login-input"
                            required
                            onChange={handleChange}
                        />
                        {fieldErrors.fname && <div style={errorStyle}>{fieldErrors.fname[0]}</div>}

                        <input
                            type="text"
                            name="lname"
                            placeholder="Last Name"
                            className="login-input"
                            required
                            onChange={handleChange}
                        />
                        {fieldErrors.lname && <div style={errorStyle}>{fieldErrors.lname[0]}</div>}

                        <input
                            type="email"
                            name="email"
                            placeholder="Email"
                            className="login-input"
                            required
                            onChange={handleChange}
                        />
                        {fieldErrors.email && <div style={errorStyle}>{fieldErrors.email[0]}</div>}

                        <input
                            type="tel"
                            name="phone_no"
                            placeholder="Phone Number"
                            className="login-input"
                            required
                            onChange={handleChange}
                        />
                        {fieldErrors.phone_no && <div style={errorStyle}>{fieldErrors.phone_no[0]}</div>}

                        <button type="submit" className="login-button">Register</button>
                    </form>
                </>
            ) : (
                <OtpForm email={formData.email} onSuccess={handleOtpSuccess} />
            )}
        </>
    );
};

export default RegisterForm;
