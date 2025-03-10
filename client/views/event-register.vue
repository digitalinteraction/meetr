<script lang="ts" setup>
import { fetchAuth, useAuth, useEventDetails, useI18n } from "../lib.js";

import { useRouter } from "vue-router";
import AttendEvent from "../components/attend-event.vue";
import CreateAccount from "../components/create-account.vue";
import MainLayout from "../components/main-layout.vue";

const text = useI18n();
const auth = useAuth();
const router = useRouter();

const props = defineProps<{ event_slug: string }>();

const { details } = useEventDetails(() => props.event_slug);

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
