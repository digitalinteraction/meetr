<script lang="ts" setup>
defineProps<{ value: any; label?: string }>();
</script>

<template>
  <details>
    <summary>DEBUG{{ label ? `: ${label}` : "" }}</summary>
    <pre>{{ value }}</pre>
  </details>
</template>
