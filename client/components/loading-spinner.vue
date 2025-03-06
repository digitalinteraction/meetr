<script setup lang="ts">
import SimpleIcon from "./simple-icon.vue";
</script>

<template>
  <div class="loadingSpinner">
    <SimpleIcon name="spinner" label="Loading..." />
  </div>
</template>

<style>
@keyframes loadingSpinnerSpin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
.loadingSpinner {
  line-height: 1;
}
.loadingSpinner svg {
  animation: loadingSpinnerSpin 1s linear 0s infinite;
}
</style>
