<script lang="ts" setup>
import { computed } from "vue";

import { apiClient } from "../api.ts";
import {
  FALLBACK_AVATAR,
  fetchAuth,
  useAuth,
  useEventDetails,
  useI18n,
} from "../lib.ts";

import MainLayout from "../components/main-layout.vue";
import ProfileAnswers from "../components/profile-answers.vue";
import SvgIcon from "../components/svg-icon.vue";
import MatchDetails from "../components/match-details.vue";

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

// const connection = computed(() => {
//   if (!auth.value.profile || !details.value || !profile.value) return null;

//   for (const attendee of details.value.connections) {
//     if (attendee.target_id !== profile.value.user_id) continue;
//     if (attendee.kind === "met") return "met";
//     if (attendee.kind === "interest") return "interest";
//   }
//   return "none";
// });

// async function onAdd() {
//   await setInterest(true);
// }

// async function onRemove() {
//   await setInterest(false);
// }

// async function setInterest(interest: boolean) {
//   if (!profile.value) return;
//   await apiClient.setInterest(profile.value.user_id, interest);
//   fetchAuth();
//   await fetchDetails();
// }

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
        <section class="flow">
          <h1 class="eventProfile-name">{{ profile.name }}</h1>
          <p class="eventProfile-role">{{ profile.role }}</p>
          <p class="eventProfile-bio">{{ profile.bio }}</p>
          <cluster-layout v-if="!match">
            <RouterLink :to="matchRoute" class="button">
              <icon-layout>
                <SvgIcon name="share" />
                {{ text("event_profile.match_action") }}
              </icon-layout>
            </RouterLink>
          </cluster-layout>
        </section>
      </sidebar-layout>

      <MatchDetails v-if="match" :match="match" />

      <section class="flow">
        <ProfileAnswers :details="details" :profile="profile" />
      </section>

      <section class="flow" v-if="!match">
        <h2>{{ text("event_profile.match_title") }}</h2>
        <p>{{ text("event_profile.match_text") }}</p>
        <cluster-layout>
          <RouterLink :to="matchRoute" class="button">
            <icon-layout>
              <SvgIcon name="share" />
              {{ text("event_profile.match_action") }}
            </icon-layout>
          </RouterLink>
        </cluster-layout>
      </section>

      <!-- <section class="flow">
        <stack-layout>
          <button v-if="connection === 'none'" @click="onAdd">
            {{ text("event_profile.add_action") }}
          </button>
          <button v-if="connection === 'interest'" @click="onRemove">
            {{ text("event_profile.remove_action") }}
          </button>
        </stack-layout>
      </section> -->
    </stack-layout>
  </MainLayout>
</template>

<style>
.eventProfile-name {
}
.eventProfile-role {
}
.eventProfile-avatar {
  border-radius: 50%;
}

.inlineLabel {
  background-color: var(--highlight);
  padding: 0 0.4em;
  border-radius: 0.3em;
  font-style: italic;
}
</style>
