// Entry point: find the <div id="root"> in index.html and draw <App /> inside it.
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./style.css";

createRoot(document.getElementById("root")).render(<App />);
