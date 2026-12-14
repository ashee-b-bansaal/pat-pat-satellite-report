import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/big-shoulders-display/900'
import '@fontsource/big-shoulders-display/700'
import '@fontsource/funnel-sans/400'
import '@fontsource/funnel-sans/500'
import '@fontsource/funnel-sans/700'
import '@fontsource/jetbrains-mono/400'
import '@fontsource/jetbrains-mono/700'
import './styles/global.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
