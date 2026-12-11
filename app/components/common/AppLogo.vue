<script setup lang="ts">
import logo from '~/assets/brand/flightshade.svg?raw'
</script>

<template>
  <!-- Authored local SVG paths, with no user-provided markup. -->
  <!-- eslint-disable-next-line vue/no-v-html -->
  <span class="app-logo" aria-hidden="true" v-html="logo" />
</template>

<style scoped lang="scss">
.app-logo {
  display: inline-flex;
  width: auto;
  max-width: 160px;
  height: 28px;
  :deep(svg) {
    display: block;
    width: auto;
    height: 100%;
    max-width: 100%;
  }
}
@media (max-width: 900px) {
  .app-logo {
    height: 25px;
  }
}
</style>
