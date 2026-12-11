import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  ignores: ['public/**', 'app/assets/data/**'],
  rules: {
    'vue/multi-word-component-names': 'off',
  },
})
