import { createContext, useContext, useState } from "react";

const I18nContext = createContext();

export default function I18nProvider({ children }) {
  const [lang, setLang] = useState("en");

  const toggleLang = () => {
    setLang((prev) => (prev === "en" ? "ar" : "en"));
    document.documentElement.dir = lang === "en" ? "rtl" : "ltr";
  };

  return (
    <I18nContext.Provider value={{ lang, toggleLang }}>
      {children}
    </I18nContext.Provider>
  );
}

export const useLang = () => useContext(I18nContext);
