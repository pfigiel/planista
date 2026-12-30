import { createRequire } from 'node:module'
import { createPostcssConfig } from '@planista/postcss-config'

const require = createRequire(import.meta.url)

export default createPostcssConfig({
  mixinsFiles: [require.resolve('@planista/ui-kit/mixins.css')],
})
