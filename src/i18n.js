// src/i18n.js
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

// Example translations
const resources = {
  en: {
    translation: {
      contactUs: "Contact Us",
      email: "Dealsmarttrading@outlook.com",
      call: "Call +971554781847",
      followUs: "Follow us on",
      address: "Flat no. 1004, 10th Floor Titanium Tower, Al karama Dubai UAE",
      language: "English",

      // Customer Service
      customerService: "Customer Service",
      serviceWarranty: "Service & Warranty",
      returnExchange: "Return & Exchange",
      deliveryInstallations: "Delivery & Installations",
      dealsSmartCare: "Deals Smart Care",
      extendedWarranty: "Deals Smart Extended Warranty",
      guaranteedBuyBack: "Deals Smart Guaranteed Buy Back",
      faqs: "FAQs",

      // Online
      online: "Deal Smart Online",
      trustedStore: "Trusted Store Network",
      secureTransactions: "3D Secure Transactions",
      paymentOnDelivery: "Payment on Delivery",
      easypay: "Easypay Installments",
      expressDelivery: "Express Delivery",
      clickCollect: "Click & Collect",

      // About
      about: "About Deal Smart",
      profile: "Deals Smart Group Profile",
      careers: "Deals Smart Careers",
      locations: "Store & Service Locations",
      terms: "Terms & Conditions",
      privacy: "Privacy Policy",
      blogs: "Blogs",

      // Payment
      paymentMethod: "Payment Method",

      // Footer
      copyright:
        "Copyright @ 2025 Deal Smart Electronics Company Ltd LLC Terms & Condition | Privacy Policy & Cookie | Sitemap",
    },
  },
  ar: {
    translation: {
      contactUs: "اتصل بنا",
      email: "Dealsmarttrading@outlook.com",
      call: "اتصل +971554781847",
      followUs: "تابعنا على",
      address:
        "شقة رقم 1004، الطابق العاشر، برج تيتانيوم، الكرامة دبي الإمارات",
      language: "العربية",

      // Customer Service
      customerService: "خدمة العملاء",
      serviceWarranty: "الخدمة والضمان",
      returnExchange: "الإرجاع والتبديل",
      deliveryInstallations: "التوصيل والتركيب",
      dealsSmartCare: "رعاية ديلز سمارت",
      extendedWarranty: "ضمان ممتد ديلز سمارت",
      guaranteedBuyBack: "إعادة شراء مضمونة",
      faqs: "الأسئلة الشائعة",

      // Online
      online: "ديلز سمارت أونلاين",
      trustedStore: "شبكة المتاجر الموثوقة",
      secureTransactions: "معاملات آمنة 3D",
      paymentOnDelivery: "الدفع عند الاستلام",
      easypay: "أقساط إيزي باي",
      expressDelivery: "توصيل سريع",
      clickCollect: "استلام من المتجر",

      // About
      about: "حول ديلز سمارت",
      profile: "ملف مجموعة ديلز سمارت",
      careers: "وظائف ديلز سمارت",
      locations: "مواقع المتاجر والخدمات",
      terms: "الشروط والأحكام",
      blogs: "مدونات",

      // Payment
      paymentMethod: "طريقة الدفع",

      // Footer
      copyright:
        "حقوق النشر @ 2025 شركة ديلز سمارت للإلكترونيات المحدودة ذ.م.م الشروط والأحكام | سياسة الخصوصية وملفات تعريف الارتباط | خريطة الموقع",
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: "en", // default language
  fallbackLng: "en",
  interpolation: {
    escapeValue: false, // react already escapes
  },
});

export default i18n;
