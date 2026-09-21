<script setup lang="ts">
import SimpleIcon from "./simple-icon.vue";
</script>

<template>
  <SimpleIcon name="loading" label="Loading..." class="loadingSpinner" />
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
  animation: loadingSpinnerSpin 1s linear 0s infinite;
}
</style>
