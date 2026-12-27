import { createRoot } from "react-dom/client";
import App from "./App";
import { registerPwa } from "./pwa";
import "@fontsource/fredoka/latin-700.css";
import "@fontsource/nunito/latin-800.css";
import "./index.css";
registerPwa();
createRoot(document.getElementById("root")!).render(<App />);
