<script lang="ts" setup>
defineProps<{ name: string; label: string }>();
defineEmits<{
  (e: "click", event: Event): void;
  (e: "dblclick", event: Event): void;
}>();
</script>

<template>
  <svg
    class="icon"
    @click="(e) => $emit('click', e)"
    @dblclick="(e) => $emit('dblclick', e)"
    :title="label"
  >
    <!-- :aria-hidden="!label" -->
    <use :href="`/assets/icons.svg#${name}`"></use>
  </svg>
</template>

<style>
.icon {
  font-size: 2rem;
  line-height: 1;
  height: 0.75em;
  height: 1cap;
  width: 0.75em;
  width: 1cap;
}
</style>
