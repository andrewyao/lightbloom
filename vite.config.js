import {defineConfig} from 'vite'
import {leaveOutDrafts,refuseDrafts} from './scripts/released.js'

// Relative asset URLs let the build run from any folder on a static host.
export default defineConfig({base:'./',plugins:[leaveOutDrafts(),refuseDrafts()]})
