<script lang="ts" setup>
import { computed, ref, watchEffect } from "vue";
import Debug from "../components/debug.vue";
import MainLayout from "../components/main-layout.vue";
import { apiClient, ApiEventDetails } from "../api";
import { useAuth, useI18n } from "../lib";

const props = defineProps<{ event_slug: string }>();

const details = ref<ApiEventDetails | null>();

const text = useI18n();
const auth = useAuth();

watchEffect(async () => {
  details.value = await apiClient.getEvent(props.event_slug);
});

const isAttending = computed(() => {
  if (!details.value || !auth.value.profile) return false;
  return details.value.attendees.some(
    (a) => a.user_id === auth.value.profile?.user.id,
  );
});

const registerRoute = computed(() => {
  return { name: "register", params: { event_slug: props.event_slug } };
});
</script>

<template>
  <MainLayout v-if="details && auth.loaded">
    <stack-layout space="s2">
      <section class="flow">
        <h1>{{ details.event.name }}</h1>
        <div class="flow" v-html="details.event.content"></div>
      </section>

      <!-- Show log-in form & register form -->
      <template v-if="!auth.profile">
        <!-- ... -->
        <section class="flow">
          <h2>{{ text("event_detail.register_heading") }}</h2>
          <p>{{ text("event_detail.register_text") }}</p>
          <p>
            <RouterLink :to="registerRoute" class="button">
              {{ text("event_detail.register_action") }}
            </RouterLink>
          </p>
        </section>
        <section class="flow">
          <h2>{{ text("event_detail.login_heading") }}</h2>
          <p>{{ text("event_detail.login_text") }}</p>
        </section>
      </template>

      <template v-else-if="auth.profile && isAttending">
        <section class="flow">
          <h2>{{ text("event_detail.targets_heading") }}</h2>
          <p>{{ text("event_detail.targets_text") }}</p>
          <!-- TODO: the list here -->
        </section>

        <section class="flow">
          <h2>{{ text("event_detail.attendees_heading") }}</h2>
          <p>{{ text("event_detail.attendees_text") }}</p>
          <!-- TODO: the list here -->
        </section>
      </template>

      <template v-else-if="auth.profile && !isAttending">
        <section class="flow">
          <h2>{{ text("event_detail.attend_heading") }}</h2>
          <p>{{ text("event_detail.attend_text") }}</p>
          <p>
            <RouterLink :to="registerRoute" class="button">
              {{ text("event_detail.attend_action") }}
            </RouterLink>
          </p>
        </section>
      </template>

      <Debug :value="details" label="event" />
      <Debug :value="auth.profile" label="profile" />
    </stack-layout>
  </MainLayout>
</template>
