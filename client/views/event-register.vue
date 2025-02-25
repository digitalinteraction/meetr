<script lang="ts" setup>
import { ref, watchEffect } from "vue";
import { apiClient, ApiEventDetails } from "../api.js";
import { fetchAuth, useAuth, useI18n } from "../lib.js";

import MainLayout from "../components/main-layout.vue";
import CreateAccount from "../components/create-account.vue";
import AttendEvent from "../components/attend-event.vue";
import Debug from "../components/debug.vue";

const text = useI18n();
const auth = useAuth();

const props = defineProps<{ event_id: string }>();
const details = ref<ApiEventDetails | null>();

watchEffect(async () => {
  if (props.event_id) {
    details.value = await apiClient.getEvent(props.event_id);
    if (!details.value) alert("TODO: event not found");
  }
});

function onUser() {
  fetchAuth();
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
      <AttendEvent v-else-if="details" :event="details.event" />

      <Debug :value="auth.profile" />
    </stack-layout>
  </MainLayout>
</template>
