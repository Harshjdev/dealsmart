import Header from "./Common/Header/Header";
import Footer from "./Common/Footer/Footer";
import Navbar from "./Components/Navbar/Navbar";

const Layout = ({ children, categories, tagsData }) => {
    console.log(categories, "layout")
    return (
        <>
            <Header categories={categories} tagsData={tagsData} />
            <Navbar categories={categories} />
            {children}
            <Footer categories={categories} />
        </>
    );
};

export default Layout;
