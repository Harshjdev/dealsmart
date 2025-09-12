import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";

import "./ContactUs.css";
import { useNavigate } from "react-router-dom";

// Assuming you have an API call to fetch categories

const ContactUs = () => {
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    useEffect(() => {
        window.scroll(0, 0);
    }, []);


    const formik = useFormik({
        initialValues: {
            fullName: "",
            queryType: "",
            email: "",
            mobilePrefix: "",
            mobile: "",
            comment: "",
        },
        validationSchema: Yup.object({
            fullName: Yup.string().required("Full Name is required"),
            queryType: Yup.string().required("Please enter topic of your query"),
            email: Yup.string().email("Invalid email address").required("Email is required"),
            mobilePrefix: Yup.string().required("Select Country Code"),
            mobile: Yup.string()
                .matches(/^[0-9]+$/, "Must be a valid number")
                .min(6, "Phone number must be at least 6 digits")
                .max(11, "Phone number must not exceed 11 digits")
                .required("Enter Phone Number"),
            comment: Yup.string().required("Please enter your queries"),
        }),
        onSubmit: (values) => {
            contactUsForm({
                body: {
                    full_name: values.fullName,
                    subject: values.queryType,
                    email: values.email,
                    phone: values.mobile,
                    message: values.comment,
                    country_code: values.mobilePrefix,
                },
            })
                .then(() => {
                    formik.resetForm();
                    navigate("/");
                })
        },
    });

    const handleCategoryClick = (categoryId) => {
        navigate(`/product?category_id=${categoryId}&per_page=12`);
    };

    return (
        <div>
            <div className="container">
                <div className="contact-main-img">
                </div>

                <div className="pdt">
                    <div className="col-80">
                        <h3 className="contact-form">Contact Form</h3>
                        <p className="contact-form-para">
                            We are always happy to help here at Deal Smart. Drop us a line using the form below.
                        </p>

                        <form onSubmit={formik.handleSubmit} className="contact-form-top">
                            {/* Full Name */}
                            <div className="full-name-head">
                                <div className="full-name">Full Name</div>
                                <input type="text" placeholder="Enter Full Name" {...formik.getFieldProps("fullName")} />
                                {formik.touched.fullName && formik.errors.fullName && <div className="error">{formik.errors.fullName}</div>}
                            </div>

                            {/* Query Type */}
                            <div className="full-name-head">
                                <div className="full-name">What can we help you with?</div>
                                <input type="text" placeholder="General" {...formik.getFieldProps("queryType")} />
                                {formik.touched.queryType && formik.errors.queryType && <div className="error">{formik.errors.queryType}</div>}
                            </div>

                            {/* Email */}
                            <div className="full-name-head">
                                <div className="full-name">Email</div>
                                <input type="email" placeholder="Enter Email Here" {...formik.getFieldProps("email")} />
                                {formik.touched.email && formik.errors.email && <div className="error">{formik.errors.email}</div>}
                            </div>

                            {/* Mobile */}
                            <div className="full-name-head">
                                <div className="full-name">Mobile No.</div>
                                <div className="flex space-bw mobile-head">
                                    <div className="col-20">
                                        <select {...formik.getFieldProps("mobilePrefix")} className="mobile-prefix-dropdown">
                                            <option value="" disabled hidden>Country Code ▼</option>
                                            <option value="+971">UAE (+971)</option>
                                            <option value="+1">USA (+1)</option>
                                            <option value="+91">India (+91)</option>
                                            <option value="+44">UK (+44)</option>
                                            <option value="+61">Australia (+61)</option>
                                        </select>
                                        {formik.touched.mobilePrefix && formik.errors.mobilePrefix && <div className="error">{formik.errors.mobilePrefix}</div>}
                                    </div>
                                    <div className="col-80">
                                        <input type="text" placeholder="Enter Mobile No. Here" {...formik.getFieldProps("mobile")} />
                                        {formik.touched.mobile && formik.errors.mobile && <div className="error">{formik.errors.mobile}</div>}
                                    </div>
                                </div>
                            </div>

                            {/* Comment */}
                            <div className="full-name-head">
                                <div className="full-name">Write your queries</div>
                                <textarea placeholder="Enter Comments Here" {...formik.getFieldProps("comment")}></textarea>
                                {formik.touched.comment && formik.errors.comment && <div className="error">{formik.errors.comment}</div>}
                            </div>

                            <button type="submit" className="contact-submit col-20">Submit</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ContactUs;
