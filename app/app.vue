<script setup lang="ts">
import basicFontUrl from '@fontsource-variable/pretendard/files/pretendard-91-wght-normal.woff2?url'

const baseURL = useRuntimeConfig().app.baseURL
// Resolve appearance before paint; the Pinia store takes over after hydration.
const appearanceScript = `(() => {
  const root = document.documentElement;
  let preference = 'system';
  try { preference = localStorage.getItem('ui:theme') || 'system'; } catch {}
  root.dataset.theme = preference === 'light' || preference === 'dark'
    ? preference : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  const connection = navigator.connection;
  if (connection && (connection.saveData || /(^|-)2g$/.test(connection.effectiveType))) {
    root.setAttribute('data-system-fonts', '');
  } else {
    const preload = document.createElement('link');
    preload.rel = 'preload'; preload.as = 'font'; preload.type = 'font/woff2';
    preload.href = ${JSON.stringify(basicFontUrl)}; preload.crossOrigin = 'anonymous';
    document.head.appendChild(preload);
  }
})();`
useHead({
  meta: [{ name: 'color-scheme', content: 'light dark' }],
  link: [
    { rel: 'icon', type: 'image/svg+xml', href: `${baseURL}favicon.svg` },
    { rel: 'icon', sizes: '16x16 32x32 48x48', href: `${baseURL}favicon.ico` },
    { rel: 'apple-touch-icon', sizes: '180x180', href: `${baseURL}apple-touch-icon.png` },
  ],
  script: [{ key: 'ui-appearance', innerHTML: appearanceScript, tagPriority: 'critical' }],
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
