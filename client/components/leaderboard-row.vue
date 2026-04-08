<script lang="ts" setup>
defineProps<{ name: string; avatar: string; count: number }>();
</script>

<template>
  <div class="leaderRow">
    <img :src="avatar" width="42" height="42" class="rounded" />

    <span class="leaderRow-name">{{ name }}</span>
    <span class="leaderRow-count">{{ count }}</span>
  </div>
</template>

<style>
.leaderRow {
  display: flex;
  align-items: center;
  gap: var(--s-1);
}
.leaderRow img {
  object-fit: cover;
}
.leaderRow-name {
  flex: 1;
  line-height: 1.2;
}
.leaderRow-count {
  font-family: var(--font-mono);
}
</style>
