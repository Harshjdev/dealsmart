import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import i18next from "i18next";

export default function About() {
    //add content containing folder to useTranslation hook
    //can add multiple folders to this hook
    const { i18n, t } = useTranslation(["About"]);

    //default translation will be in English if some error happens 
    //when the page load
    useEffect(() => {
        if (localStorage.getItem("i18nextLng")?.length > 2) {
            i18next.changeLanguage("en");
        }
    }, []);
    const handleLanguageChange = (e) => {
        i18n.changeLanguage(e.target.value);
    };
    return (
        <div>
            //set selected language in the local storage for a better user experience
            <select
                value={localStorage.getItem("i18nextLng")}
                onChange={handleLanguageChange}
            >
                //make sure to use the same json file name as the values
                <option value="en">English</option>
                <option value="jp">Japanese</option>
            </select>
            //can display content using useTranslation hook by calling
            //key values in json files
            <h1>{t("heading")}</h1>
            <p>{t("message")}</p>
        </div>
    )
}