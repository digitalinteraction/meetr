<script lang="ts" setup>
import { computed } from "vue";
import { useRouter } from "vue-router";

import AttendEvent from "../components/attend-event.vue";
import CreateAccount from "../components/create-account.vue";
import MainLayout from "../components/main-layout.vue";
import SvgIcon from "../components/svg-icon.vue";
import { fetchAuth, useAuth, useEventDetails, useI18n } from "../lib.js";
import SlimLayout from "../components/slim-layout.vue";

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
  <SlimLayout v-if="auth.loaded">
    <stack-layout space="s3">
      <p class="backButton">
        <RouterLink :to="eventRoute">
          <icon-layout space="s-3">
            <SvgIcon name="left" />
            <span>{{ text("event_profile.back") }}</span>
          </icon-layout>
        </RouterLink>
      </p>

      <CreateAccount v-if="!auth.profile" @user="onUser" />
      <AttendEvent
        v-else-if="details"
        :event="details.event"
        @submit="onAttend"
      />

      <!-- <Debug :value="auth.profile" /> -->
    </stack-layout>
  </SlimLayout>
</template>
