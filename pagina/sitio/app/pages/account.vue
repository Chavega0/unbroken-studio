<script setup lang="ts">
  import { definePageMeta } from '#imports'

  // Los correos de Go High Level pueden abrir /account: aquí la cuenta vive en /cuenta.
  definePageMeta({ redirect: '/cuenta' })
</script>

<template>
  <div />
</template>
