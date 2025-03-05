<script lang="ts" setup>
import { ref, watchEffect } from "vue";
import { apiClient, ApiEventDetails } from "../api.js";
import { fetchAuth, useAuth, useI18n } from "../lib.js";

import MainLayout from "../components/main-layout.vue";
import CreateAccount from "../components/create-account.vue";
import AttendEvent from "../components/attend-event.vue";
import Debug from "../components/debug.vue";
import { useRouter } from "vue-router";

const text = useI18n();
const auth = useAuth();
const router = useRouter();

const props = defineProps<{ event_slug: string }>();
const details = ref<ApiEventDetails | null>();

watchEffect(async () => {
  if (props.event_slug) {
    details.value = await apiClient.getEvent(props.event_slug);
    if (!details.value) alert("TODO: event not found");
  }
});

function onUser() {
  fetchAuth();
}

function onAttend() {
  router.push({
    name: "event",
    params: { event_slug: props.event_slug },
  });
}
</script>

<template>
  <MainLayout v-if="auth.loaded">
    <stack-layout>
      <section class="flow">
        <h1>{{ text("event_register.title") }}</h1>
        <p>{{ text("event_register.text") }}</p>
      </section>

      <CreateAccount v-if="!auth.profile" @user="onUser" />
      <AttendEvent
        v-else-if="details"
        :event="details.event"
        @submit="onAttend"
      />

      <!-- <Debug :value="auth.profile" /> -->
    </stack-layout>
  </MainLayout>
</template>
