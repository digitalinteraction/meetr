<script lang="ts" setup>
import { computed } from "vue";

import { FALLBACK_AVATAR, useAuth, useEventDetails, useI18n } from "../lib.ts";

import MainLayout from "../components/main-layout.vue";
import MatchDetails from "../components/match-details.vue";
import ProfileAnswers from "../components/profile-answers.vue";
import SvgIcon from "../components/svg-icon.vue";
import ConnectCallout from "../components/connect-callout.vue";

const props = defineProps<{ event_slug: string; user_id: string | number }>();

const { details, fetchDetails } = useEventDetails(() => props.event_slug);

const profile = computed(() => {
  if (!details.value) return null;
  return details.value.attendees.find(
    (a) => `${a.user_id}` === `${props.user_id}`,
  );
});

const altText = computed(() => `Profile picture for ${profile.value?.name}`);

const auth = useAuth();
const text = useI18n();

const eventRoute = computed(() => ({
  name: "event",
  params: { event_slug: props.event_slug },
}));

const matchRoute = computed(() => ({
  name: "match",
  params: { event_slug: props.event_slug, user_id: props.user_id },
}));

const match = computed(() =>
  details.value?.met.find((c) => c.id === parseInt(props.user_id as string)),
);
</script>

<template>
  <MainLayout v-if="auth.profile && profile && details">
    <stack-layout space="s3">
      <p class="backButton">
        <RouterLink :to="eventRoute">
          <icon-layout space="s-3">
            <SvgIcon name="left" />
            <span>{{ text("event_profile.back") }}</span>
          </icon-layout>
        </RouterLink>
      </p>
      <sidebar-layout sideWidth="150px" contentMin="66.6%">
        <center-layout max="150px">
          <frame-layout ratio="1:1">
            <img
              class="eventProfile-avatar"
              :src="profile.avatar_url ?? FALLBACK_AVATAR"
              :alt="altText"
            />
          </frame-layout>
        </center-layout>
        <section class="brightCard flow">
          <h1 class="eventProfile-name">{{ profile.name }}</h1>
          <p class="eventProfile-role">{{ profile.role }}</p>
          <p class="eventProfile-bio">{{ profile.bio }}</p>

          <ProfileAnswers :details="details" :profile="profile" />
        </section>
      </sidebar-layout>

      <ConnectCallout v-if="!match" :event="event_slug" />

      <MatchDetails v-if="match" :match="match" />
    </stack-layout>
  </MainLayout>
</template>

<style>
.eventProfile-avatar {
  border-radius: var(--radius-circle);
}
</style>
