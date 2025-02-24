<script lang="ts" setup>
defineProps<{ size?: string }>();
</script>

<template>
  <header>
    <RouterLink :to="{ name: 'home' }" class="mainBrand">Meetr</RouterLink>

    <template v-if="$slots.title">
      /
      <slot name="title"></slot>
    </template>
  </header>
  <main>
    <center-layout :max="size ?? 'var(--measure)'">
      <slot></slot>
    </center-layout>
  </main>
  <footer>Made by <a href="https://openlab.ncl.ac.uk">Open Lab</a></footer>
</template>
