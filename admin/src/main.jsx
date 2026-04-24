import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./styles/globals.css";
import QueryProvider from "./app/providers/QueryProvider";
import AuthProvider from "./app/providers/AuthProvider";
import ThemeProvider from "./app/providers/ThemeProvider.jsx";
import I18nProvider from "./app/providers/I18nProvider.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <QueryProvider>
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>
  </QueryProvider>,
);
