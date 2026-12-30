import { fileURLToPath } from 'node:url'
import { createPostcssConfig } from '@planista/postcss-config'

export default createPostcssConfig({
  mixinsFiles: [fileURLToPath(new URL('src/mixins.css', import.meta.url))],
})
