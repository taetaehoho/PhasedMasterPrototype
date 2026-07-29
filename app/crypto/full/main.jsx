import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./styles/tokens.css";
import "./styles/fonts.css";
import "./styles/global.css";

// Embed mode (iframe in the longshot prototype): flush top-left, no centering pad.
if (new URLSearchParams(window.location.search).has("embed")) {
  document.body.classList.add("embed");
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
