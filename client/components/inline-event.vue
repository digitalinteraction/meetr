<script lang="ts" setup>
import { computed } from "vue";
import type { ApiEvent, ApiEventDetails } from "../api.ts";
import { useI18n } from "../lib.ts";
import SvgIcon from "./svg-icon.vue";

const props = defineProps<{ details: ApiEventDetails }>();

const date = computed(() => {
  if (!props.details.event.start_time) return null;
  const date = new Date(props.details.event.start_time);
  if (Number.isNaN(date.getTime())) return null;

  const fmt = new Intl.DateTimeFormat(undefined, {
    dateStyle: "short",
  });
  return fmt.format(date);
});
</script>

<template>
  <div class="inlineEvent">
    <p class="inlineEvent-title">
      <icon-layout>
        <SvgIcon name="event" />
        {{ details.event.name }}
      </icon-layout>
    </p>
    <p class="inlineEvent-info">
      <cluster-layout space="s0">
        <span v-if="details.event.organiser">
          {{ details.event.organiser }}
        </span>
        <span v-if="details.attendees.length > 0">
          {{ details.attendees.length }} attendees
        </span>
        <span v-if="date"> {{ date }} </span>
      </cluster-layout>
    </p>
  </div>
</template>

<style>
.inlineEvent {
  background: var(--meetr-blue);
  color: var(--meetr-white);
  padding: var(--s0);
  border-radius: var(--radius-large);
  box-shadow: 3px 5px 15px rgba(0, 0, 0, 0.2);
}
.inlineEvent-title {
  font-size: var(--size-l);
  font-family: var(--font-family-heading);
  font-weight: 500;
}
</style>
