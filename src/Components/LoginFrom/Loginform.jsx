import React, { useState, useContext } from "react";
import { toast } from "react-toastify";
import { loginCustomer } from "../../store/Services/AllApi";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../Context/UserContext";
import OtpForm from "../OtpForm/OtpForm"; // ✅ new component

const LoginForm = ({ onSwitchToRegister, onLoginSuccess }) => {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState("login"); // login → otp
    const [pendingEmail, setPendingEmail] = useState("");

    const navigate = useNavigate();
    const { setUser, pendingCheckout, setPendingCheckout } =
        useContext(UserContext);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // ✅ send only email in payload
            const loginResponse = await loginCustomer({ email });

            if (loginResponse.status) {
                // ✅ Show OTP step, don't setUser yet
                setPendingEmail(email);
                setStep("otp");
                toast.success("OTP sent to your email!");
            } else {
                toast.error(
                    loginResponse.message || "Login failed. Please check your email."
                );
            }
        } catch (error) {
            console.error("Login error:", error);
            toast.error("Something went wrong. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    // ✅ Handle OTP success here
    const handleOtpSuccess = async (user, token) => {
        try {
            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));
            setUser(user);
            window.dispatchEvent(new Event("user-logged-in"));
            toast.success("Login successful!");
            if (onLoginSuccess) onLoginSuccess(user);
        } catch (err) {
            console.error("OTP success handling failed:", err);
            toast.error("Login failed after OTP.");
        }
    };


    return (
        <div className="login-wrapper">
            {step === "login" && (
                <>
                    <h2 className="login-title">Login</h2>
                    <form className="login-form" onSubmit={handleSubmit}>
                        <input
                            type="email"
                            placeholder="Email"
                            className="login-input"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <button type="submit" className="login-button" disabled={loading}>
                            {loading ? "Sending OTP..." : "Login"}
                        </button>
                    </form>

                    <p className="register-text">
                        Don’t have an account?{" "}
                        <a href="#" onClick={onSwitchToRegister}>
                            Register
                        </a>
                    </p>
                </>
            )}

            {step === "otp" && (
                <OtpForm
                    email={pendingEmail}           // pass the email from login step
                    onSuccess={(user) => handleOtpSuccess(user)} // pass user + token to your login success handler
                />
            )}

        </div>
    );
};

export default LoginForm;
