<script lang="ts" setup>
import { fetchAuth, useAuth, useEventDetails, useI18n } from "../lib.js";

import { useRouter } from "vue-router";
import AttendEvent from "../components/attend-event.vue";
import CreateAccount from "../components/create-account.vue";
import MainLayout from "../components/main-layout.vue";
import { computed } from "vue";
import SvgIcon from "../components/svg-icon.vue";

const text = useI18n();
const auth = useAuth();
const router = useRouter();

const props = defineProps<{ event_slug: string }>();

const { details } = useEventDetails(() => props.event_slug);

const eventRoute = computed(() => ({
  name: "event",
  params: { event_slug: props.event_slug },
}));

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
    <stack-layout space="s3">
      <p class="backButton">
        <RouterLink :to="eventRoute">
          <icon-layout space="s-3">
            <SvgIcon name="left" />
            <span>{{ text("event_profile.back") }}</span>
          </icon-layout>
        </RouterLink>
      </p>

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
