<script lang="ts" setup>
import { computed } from "vue";
import type { ApiEvent } from "../api.ts";
import SimpleIcon from "./simple-icon.vue";

const props = defineProps<{ event: ApiEvent }>();

const route = computed(() => ({
  name: "event",
  params: { event_slug: props.event.slug },
}));
</script>

<template>
  <RouterLink :to="route" class="eventRow">
    <stack-layout space="0">
      <cluster-layout space="s-1" align="center">
        <span class="eventRow-title">{{ event.name }}</span>
        <SimpleIcon name="right" label="" />
      </cluster-layout>
      <span class="eventRow-subtitle">
        {{ event.organiser || event.location }}
      </span>
    </stack-layout>
  </RouterLink>
</template>

<style>
.eventRow {
  text-decoration: none;
  color: var(--color);
}
.eventRow-title {
  font-size: 1.2em;
  font-weight: 600;

  text-decoration: underline;
  text-decoration-color: var(--color);
}
.eventRow-subtitle {
}
</style>
