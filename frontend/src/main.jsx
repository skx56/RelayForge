import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import store from "./redux/store";
import { ThemeProvider } from "./components/Theme";
import Home from "./pages/Home";
import "./index.css";
createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <ThemeProvider>
      <Home />
    </ThemeProvider>
  </Provider>,
);
