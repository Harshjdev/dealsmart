import React, { useEffect, useState, Suspense } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { cordsCategory, mostUsedTags } from "./store/Services/AllApi";
import Layout from "./Layout";
import Homepage from "./Pages/Homepage/Homepage";
import Shop from "./Pages/Shop/Shop";
import Categories from "./Pages/Categories/Categories";
import DealsDay from "./Pages/DealsDay/DealsDay";
import NewRelease from "./Pages/NewRelease/NewRelease";
import Brands from "./Pages/Brands/Brands";
import Accessories from "./Pages/Accessories/Accessories";
import BuyAgain from "./Pages/BuyAgain/BuyAgain";
import SmartDeals from "./Components/SmartDeals/SmartDeals";
import About from "./Pages/Aboutus/About";
import Wishlist from "./Pages/Wishlist/Wishlist";
import ProductDetails from "./Pages/ProductDetails/ProductDetails";
import Cart from "./Pages/Cart/Cart";
import ContactUs from "./Components/ContactUs/ContactUs";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Terms from "./Pages/TermsandConditon/Terms";
import ReturnRefund from "./Components/ReturnRefund/ReturnRedund";
import PrivacyPolicy from "./Pages/PrivacyPolicy/PrivacyPolicy";
import MobileSearch from "./Pages/MoblileSearch/MobileSearch";
import Checkout from "./Pages/Checkout/Checkout";

// 👇 import your i18n configuration
import "./i18n";
import Dashboard from "./Pages/Dashboard/Dashboard";
import NewArrival from "./Pages/NewArrival/NewArrival";
import BestSeller from "./Pages/BestSeller/BestSeller";

export default function App() {
  const [categoryData, setCategoryData] = useState([]);
  const [tagsData, setTagsData] = useState([]);

  useEffect(() => {
    cordsCategory({ body: {} })
      .then((response) => {
        if (response.status && Array.isArray(response.data)) {
          setCategoryData(response.data);
        } else {
          setCategoryData([]);
        }
      })
      .catch((error) => {
        console.error("Error fetching categories:", error);
      });

    mostUsedTags({ body: {} })
      .then((response) => {
        if (response.status && Array.isArray(response.data)) {
          setTagsData(response.data);
        } else {
          setTagsData([]);
        }
      })
      .catch((error) => {
        console.error("Error fetching tags:", error);
      });
  }, []);

  return (
    <BrowserRouter>
      <Layout categories={categoryData} tagsData={tagsData}>
        {/* Suspense will handle translation loading */}
        <Suspense fallback={<div>Loading...</div>}>
          <Routes>
            <Route path="/" element={<Homepage />} />
            <Route path="/shop" element={<Shop key={location.search} />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/dealsday" element={<DealsDay />} />
            <Route path="/newrelease" element={<NewRelease />} />
            <Route path="/brands" element={<Brands />} />
            <Route path="/product-details" element={<ProductDetails />} />
            <Route path="/accessories" element={<Accessories />} />
            <Route path="/buyagain" element={<BuyAgain />} />
            <Route path="/smartdeals" element={<SmartDeals />} />
            <Route path="/aboutus" element={<About />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/contactus" element={<ContactUs />} />
            <Route path="/termsandconditions" element={<Terms />} />
            <Route path="/returnrefund" element={<ReturnRefund />} />
            <Route path="/privacypolicy" element={<PrivacyPolicy />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/newarrival" element={<NewArrival />} />
            <Route path="/bestseller" element={<BestSeller />} />
            <Route path="/checkout" element={<Checkout />} />


            <Route
              path="/search"
              element={
                <MobileSearch tagsData={tagsData} categories={categoryData} />
              }
            />
          </Routes>
        </Suspense>
      </Layout>

      <ToastContainer position="top-right" autoClose={2000} />
    </BrowserRouter>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
