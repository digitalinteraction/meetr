<script lang="ts" setup>
import { computed } from "vue";
import type { ApiEvent, ApiEventDetails } from "../api.ts";
import { useI18n } from "../lib.ts";
import SvgIcon from "./svg-icon.vue";
import { useRouter } from "vue-router";
import { eventRoute } from "../router.ts";

const props = defineProps<{
  details: ApiEventDetails;
  interactive?: boolean;
}>();

const date = computed(() => {
  if (!props.details.event.start_time) return null;
  const date = new Date(props.details.event.start_time);
  if (Number.isNaN(date.getTime())) return null;

  const fmt = new Intl.DateTimeFormat(undefined, {
    dateStyle: "short",
  });
  return fmt.format(date);
});

const router = useRouter();

function onClick() {
  if (!props.interactive) return;
  router.push(eventRoute(props.details.event.slug));
}
</script>

<template>
  <div
    class="inlineEvent"
    @click="onClick"
    :role="interactive ? 'link' : undefined"
  >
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
  border-radius: var(--radius-regular);
  box-shadow: 3px 5px 15px rgba(0, 0, 0, 0.2);

  display: flex;
  flex-direction: column;
  gap: var(--s-2);

  &[role="link"] {
    cursor: pointer;

    &:hover .inlineEvent-title {
      text-decoration: underline;
    }
  }
}
.inlineEvent-title {
  font-size: var(--size-xl);
  font-family: var(--font-family-heading);
  font-weight: 600;
}
.inlineEvent-info {
  opacity: 0.8;
}
</style>
