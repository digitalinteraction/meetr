<script lang="ts" setup>
import { computed } from "vue";
import type { ApiEventDetails } from "../api.ts";
import { useI18n } from "../lib.ts";
import EventCard from "./event-card.vue";
import SlimLayout from "./slim-layout.vue";
import { loginRoute, registerRoute } from "../router.ts";

const props = defineProps<{ slug: string; details: ApiEventDetails }>();

const text = useI18n();

const registerURL = computed(() => {
  return registerRoute(props.slug);
});

const loginURL = computed(() => {
  return loginRoute(props.slug);
});
</script>

<template>
  <SlimLayout>
    <stack-layout space="s3">
      <header class="pageHeader">
        <h1>{{ text("event_landing.title") }}</h1>
        <p>{{ text("event_landing.text") }}</p>
      </header>

      <EventCard :details="details" />

      <menu-layout>
        <RouterLink :to="registerURL" class="as-button">
          {{ text("event_landing.register_action") }}
        </RouterLink>
        <RouterLink :to="loginURL" class="as-button is-text">
          {{ text("event_landing.login_action") }}
        </RouterLink>
      </menu-layout>
    </stack-layout>
  </SlimLayout>
</template>
