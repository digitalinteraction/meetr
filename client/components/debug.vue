<script lang="ts" setup>
defineProps<{ value: any }>();
</script>

<template>
  <details>
    <summary>DEBUG</summary>
    <pre>{{ value }}</pre>
  </details>
</template>
