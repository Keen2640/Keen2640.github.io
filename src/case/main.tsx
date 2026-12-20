import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import '../index.css'
import './case.css'
import EmberGs from './EmberGs.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <EmberGs />
  </StrictMode>,
)
