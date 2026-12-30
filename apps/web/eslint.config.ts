import { defineConfig } from 'eslint/config'
import { react } from '@planista/eslint-config'

export default defineConfig(
  { ignores: ['dist/**', 'src/routing/routeTree.gen.ts'] },
  react(import.meta.dirname),
  {
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@mantine/*'],
              message:
                'Import from @planista/ui-kit instead. If something is missing, add a narrowed wrapper there.',
            },
          ],
        },
      ],
    },
  },
)
