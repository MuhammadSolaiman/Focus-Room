import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/fraunces'
import './styles/index.css'
import App from './App'
import { createDemoData } from './lib/demo'
import { STORAGE_KEY } from './lib/storage'

// Open the app with ?demo=1 to load a sample student-entrepreneur
// history. The URL is cleaned so a reload keeps the normal saved data.
try {
  const url = new URL(window.location.href)
  if (url.searchParams.get('demo') === '1') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(createDemoData()))
    url.searchParams.delete('demo')
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`)
  }
} catch {
  // A broken URL or blocked storage should never stop the app from loading.
}

const root = document.getElementById('root')
if (!root) throw new Error('Root element not found')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
