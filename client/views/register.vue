<script lang="ts" setup>
import { computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import CreateAccount from "../components/create-account.vue";
import SlimLayout from "../components/slim-layout.vue";
import { fetchAuth, useAuth, useEventDetails } from "../lib.ts";
import { eventRoute, loginRoute } from "../router.ts";
import InlineEvent from "../components/inline-event.vue";

const auth = useAuth();
const router = useRouter();
const route = useRoute();

const event = computed(() => {
  return typeof route.query.event === "string" ? route.query.event : null;
});

const { details } = useEventDetails(() => event.value);

const eventURL = computed(() => (event.value ? eventRoute(event.value) : null));

async function checkRegistration(): Promise<void> {
  await fetchAuth();
  if (auth.value.profile && eventURL.value) {
    router.replace(eventURL.value);
  }
}

onMounted(async () => {
  await checkRegistration();
});
</script>

<template>
  <SlimLayout>
    <stack-layout space="s3">
      <!-- <BackButton v-if="eventURL" :to="eventURL" /> -->

      <InlineEvent :details="details" v-if="details" interactive />

      <CreateAccount
        v-if="!auth.profile"
        @user="checkRegistration"
        :event-slug="event"
      />
    </stack-layout>
  </SlimLayout>
</template>

<style></style>
