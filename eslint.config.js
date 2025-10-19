import neostandard from 'neostandard'
import globals from 'globals'

export default neostandard({
  ignores: ['dist/**/*', 'tests/**'],  // Ignore files in dist/ and tests/ directories
  globals: {
    ...globals.browser,
    chrome: 'readonly'
  },
})
