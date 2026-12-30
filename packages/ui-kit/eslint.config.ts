import { defineConfig } from 'eslint/config'
import { react } from '@planista/eslint-config'

export default defineConfig(react(import.meta.dirname))
