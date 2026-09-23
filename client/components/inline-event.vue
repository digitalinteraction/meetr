<script lang="ts" setup>
import { useRouter } from "vue-router";
import type { ApiEventDetails } from "../api.ts";
import { eventRoute } from "../router.ts";
import EventSubtitle from "./event-subtitle.vue";
import SvgIcon from "./svg-icon.vue";

const props = defineProps<{
  details: ApiEventDetails;
  interactive?: boolean;
}>();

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
      <EventSubtitle :details="details" />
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
