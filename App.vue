<script setup>
import AppLayout from '~/layouts/AppLayout.vue'
import FlightShadePage from '~/pages/index.vue'
defineProps({ initialLanguage: { type: String, default: 'ko' } })
</script>

<template>
  <AppLayout>
    <FlightShadePage :initial-language="initialLanguage" />
  </AppLayout>
</template>
