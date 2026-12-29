// Entry for every case-study page; <div id="root" data-page="..."> picks the page.
import { StrictMode, type ComponentType } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import '../index.css'
import './case.css'
import EmberGs from './EmberGs.tsx'
import NextRun from './NextRun.tsx'

const pages: Record<string, ComponentType> = { 'ember-gs': EmberGs, nextrun: NextRun }
const root = document.getElementById('root')!
const Page = pages[root.dataset.page ?? '']
if (!Page) throw new Error(`unknown case-study page "${root.dataset.page}"`)

// All at once, so a page that slides in is already complete and Back finds its scroll position
flushSync(() =>
  createRoot(root).render(
    <StrictMode>
      <Page />
    </StrictMode>,
  ),
)
