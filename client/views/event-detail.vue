<script lang="ts" setup>
import { computed, ref, watchEffect } from "vue";
import { useRoute } from "vue-router";
import { apiClient, ApiEventAttendee, ApiEventDetails } from "../api";
import MainLayout from "../components/main-layout.vue";
import ProfileRow from "../components/profile-row.vue";
import { useAuth, useI18n, usePeriodic } from "../lib";

const props = defineProps<{ event_slug: string }>();

const details = ref<ApiEventDetails | null>();

const text = useI18n();
const auth = useAuth();

watchEffect(async () => {
  await fetchDetails();
});

usePeriodic(10_000, async () => {
  await fetchDetails();
});

async function fetchDetails() {
  details.value = await apiClient.getEvent(props.event_slug);
}

const isAttending = computed(() => {
  if (!details.value || !auth.value.profile) return false;
  return details.value.attendees.some(
    (a) => a.user_id === auth.value.profile?.user.id,
  );
});

const registerRoute = computed(() => {
  return { name: "register", params: { event_slug: props.event_slug } };
});

const people = computed(() => {
  const interested: ApiEventAttendee[] = [];
  const uninterested: ApiEventAttendee[] = [];

  if (!details.value) return { interested, uninterested };

  const interest = new Set(
    details.value.connections
      .filter((c) => c.kind === "interest")
      .map((c) => c.target_id),
  );

  for (const attendee of details.value.attendees) {
    if (attendee.user_id === auth.value?.profile?.user.id) continue;

    if (interest.has(attendee.user_id)) {
      interested.push(attendee);
    } else {
      uninterested.push(attendee);
    }
  }

  return { interested, uninterested };
});

function profileRoute(attendee: ApiEventAttendee) {
  return { name: "profile", params: { user_id: attendee.user_id } };
}

const route = useRoute();

const loginRoute = computed(() => ({
  name: "login",
  query: {
    redirect: route.fullPath,
  },
}));
</script>

<template>
  <MainLayout v-if="details && auth.loaded">
    <stack-layout space="s3">
      <section class="flow">
        <h1>{{ details.event.name }}</h1>
        <div class="flow" v-html="details.event.content"></div>
      </section>

      <!-- Not authenticated -->
      <template v-if="!auth.profile">
        <!--
          Register form
        -->
        <section class="flow">
          <h2>{{ text("event_detail.register_heading") }}</h2>
          <p>{{ text("event_detail.register_text") }}</p>
          <p>
            <RouterLink :to="registerRoute" class="button">
              {{ text("event_detail.register_action") }}
            </RouterLink>
          </p>
        </section>

        <!--
          Log in form
        -->
        <section class="flow">
          <h2>{{ text("event_detail.login_heading") }}</h2>
          <p>{{ text("event_detail.login_text") }}</p>
          <p>
            <RouterLink :to="loginRoute" class="button">
              {{ text("event_detail.login_action") }}
            </RouterLink>
          </p>
        </section>
      </template>

      <template v-else-if="auth.profile && isAttending">
        <section class="flow">
          <h2>{{ text("event_detail.targets_heading") }}</h2>
          <p>{{ text("event_detail.targets_text") }}</p>

          <blockquote v-if="people.interested.length === 0">
            {{ text("event_detail.no_targets") }}
          </blockquote>

          <stack-layout>
            <ProfileRow
              v-for="person in people.interested"
              :profile="person"
              :event="details.event"
              :to="profileRoute(person)"
            />
          </stack-layout>
        </section>

        <section class="flow">
          <h2>{{ text("event_detail.attendees_heading") }}</h2>
          <p>{{ text("event_detail.attendees_text") }}</p>

          <stack-layout>
            <ProfileRow
              v-for="person in people.uninterested"
              :profile="person"
              :event="details.event"
              :to="profileRoute(person)"
            />
          </stack-layout>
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

      <!-- <Debug :value="details" label="event" /> -->
      <!-- <Debug :value="auth.profile" label="profile" /> -->
    </stack-layout>
  </MainLayout>
</template>
