<script lang="ts" setup>
defineProps<{ name: string; label?: string }>();
</script>

<template>
  <svg :title="label">
    <!-- :aria-hidden="!label" -->
    <use :href="`/assets/icons.svg#${name}`"></use>
  </svg>
</template>
