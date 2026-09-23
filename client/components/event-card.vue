<script lang="ts" setup>
import { computed } from "vue";
import type { ApiEvent, ApiEventDetails } from "../api.ts";
import { useI18n } from "../lib.ts";
import SvgIcon from "./svg-icon.vue";

const props = defineProps<{ details: ApiEventDetails }>();

const text = useI18n("event_card");

const dateFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
});

const eventDate = computed(() => {
  if (!props.details.event.start_time) return null;
  return dateFormat.format(new Date(props.details.event.start_time));
});
</script>

<template>
  <div class="eventCard">
    <header>
      <icon-layout>
        <SvgIcon name="event" />
        {{ details.event.name }}
      </icon-layout>
    </header>
    <dl>
      <dt v-if="eventDate">{{ text("date") }}</dt>
      <dd v-if="eventDate">{{ eventDate }}</dd>
      <dt>{{ text("location") }}</dt>
      <dd>{{ details.event.location }}</dd>
      <dt>{{ text("profiles") }}</dt>
      <dd>{{ details.attendees.length }} attendees</dd>
    </dl>
    <footer>
      <template v-if="details.event.organiser">
        {{ text("organiser") }}
        {{ details.event.organiser }}
      </template>
    </footer>
  </div>
</template>

<style>
.eventCard {
  border-radius: var(--radius-large);
  background-color: var(--meetr-white);
  box-shadow: var(--shadow-a);
  overflow: hidden;

  & > * {
    padding: var(--s0);
  }

  & > header {
    background-color: var(--meetr-blue);
    color: var(--meetr-white);
    font-size: var(--size-xl);

    font-family: var(--font-family-heading);
    font-weight: 600;
  }
  & dt {
    color: var(--meetr-gray);
    font-size: var(--size-s);
  }
  & > footer {
    font-size: var(--size-s);
    color: var(--meetr-gray);
    text-align: center;
  }

  & dd {
    color: var(--meetr-navy);
  }
}
</style>
