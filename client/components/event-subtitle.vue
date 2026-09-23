<script lang="ts" setup>
import { computed } from "vue";
import type { ApiEventDetails } from "../api.ts";

const props = defineProps<{ details: ApiEventDetails }>();

const date = computed(() => {
  if (!props.details.event.start_time) return null;
  const date = new Date(props.details.event.start_time);
  if (Number.isNaN(date.getTime())) return null;

  const fmt = new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
  });
  return fmt.format(date);
});
</script>

<template>
  <cluster-layout space="s0">
    <span v-if="details.event.organiser">
      {{ details.event.organiser }}
    </span>
    <span v-if="date"> {{ date }} </span>
    <span v-if="details.attendees.length > 0">
      {{ details.attendees.length }} attendees
    </span>
  </cluster-layout>
</template>
