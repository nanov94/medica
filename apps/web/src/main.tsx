import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

function App() {
	return (
	<main style={{ fontFamily: "system-ui", padding: "1rem" }}>
		<h1>Medica</h1>
		<p>Telegram Mini App scaffold is ready.</p>
	</main>
 	);
}

const root = document.getElementById("root");

if (!root) {
	throw new Error("Root container not found");
}

createRoot(root).render(
	<StrictMode>
		<App />
	</StrictMode>
);
