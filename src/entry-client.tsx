import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/manrope'
import './index.css'
import App from './App'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)

// Hydrate prerendered HTML only when it was rendered for this URL. A host's SPA fallback may serve
// another page's HTML (e.g. index.html for an unknown path); then render from scratch instead.
const ssrPath = root.dataset.ssrPath
const path = window.location.pathname.replace(/\/$/, '') || '/'
if (root.firstElementChild && ssrPath === path) {
  hydrateRoot(root, app)
} else {
  root.textContent = ''
  createRoot(root).render(app)
}
