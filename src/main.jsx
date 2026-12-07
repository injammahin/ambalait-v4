import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App.jsx"

// Mark images once fully loaded and decoded, so CSS can fade them in whole.
const markLoaded = (img) => {
  const done = () => (img.dataset.loaded = "1")
  img.decode ? img.decode().then(done, done) : done()
}
document.addEventListener("load", (e) => e.target.tagName === "IMG" && markLoaded(e.target), true)
document.addEventListener("error", (e) => e.target.tagName === "IMG" && (e.target.dataset.loaded = "1"), true)
new MutationObserver(() => {
  document.querySelectorAll("main img:not([data-loaded])").forEach((img) => img.complete && img.naturalWidth && markLoaded(img))
}).observe(document.documentElement, { childList: true, subtree: true })

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
)
