import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/600.css'
import '@fontsource/space-grotesk/700.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
import '@fontsource/jetbrains-mono/700.css'
import './styles/base.css'
import './styles/chapters.css'
import './styles/iso.css'
import App from './App.tsx'

if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

// Illustrations measure their content on mount; load the faces first so text widths are final.
const faces = ['400 14px Inter', '500 14px Inter', '600 14px Inter', '500 14px "Space Grotesk"', '700 14px "Space Grotesk"', '400 12px "JetBrains Mono"', '500 12px "JetBrains Mono"', '700 12px "JetBrains Mono"']
await Promise.race([
  Promise.all(faces.map((f) => document.fonts.load(f))).catch(() => {}),
  new Promise((r) => setTimeout(r, 1500)),
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
