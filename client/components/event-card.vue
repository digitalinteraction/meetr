<template>
  <div class="eventCard">
    <header>
      <icon-layout>
        <svg-icon name="event" />
        {{ event.name }}
      </icon-layout>
    </header>
    <dl>
      <dt>{{ text("date") }}</dt>
      <dd>TODO: …</dd>
      <dt>{{ text("location") }}</dt>
      <dd>{{ event.location }}</dd>
      <dt>{{ text("profiles") }}</dt>
      <dd>TODO: …</dd>
    </dl>
    <footer>
      <template v-if="event.organiser">
        {{ text("organiser") }}
        {{ event.organiser }}
      </template>
    </footer>
  </div>
</template>

<script lang="ts" setup>
import type { ApiEvent } from "../api.ts";
import { useI18n } from "../lib.ts";
import SvgIcon from "./svg-icon.vue";

defineProps<{ event: ApiEvent }>();

const text = useI18n("event_card");
</script>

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
    background-color: var(--meetr-navy);
    color: var(--meetr-ice);
    font-size: var(--size-xl);
    line-height: var(--line-height-heading);

    font-family: var(--font-family-heading);
    font-weight: 600;
  }
  & > dt {
    color: var(--meetr-gray);
  }
  & > footer {
    margin-block-start: var(--s0);
  }

  & dd {
    color: var(--meetr-navy);
  }
}
</style>
