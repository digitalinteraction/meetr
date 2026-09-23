<script lang="ts" setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import type { ApiEventAttendee, ApiEventDetails } from "../api.ts";
import { useAuth, useEventDetails, useI18n, usePeriodic } from "../lib.ts";

import MainLayout from "../components/main-layout.vue";
import ProfileAnswers from "../components/profile-answers.vue";
import ProfileRow from "../components/profile-row.vue";
import SvgIcon from "../components/svg-icon.vue";
import EventLanding from "../components/event-landing.vue";
import EventRegister from "../components/event-register.vue";
import EventSubtitle from "../components/event-subtitle.vue";
import ConnectCallout from "../components/connect-callout.vue";

const props = defineProps<{ event_slug: string }>();

const { details, fetchDetails } = useEventDetails(() => props.event_slug);

const text = useI18n();
const auth = useAuth();

usePeriodic(10_000, async () => {
  await fetchDetails();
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

// criteria = 'some_field'
// criteria = { inverse: ['field_a', 'field_b'] }
function compareProfiles(
  criteria: unknown,
  source: ApiEventAttendee,
  target: ApiEventAttendee,
) {
  if (typeof criteria === "string") {
    return compareProfileValue(
      source.answers[criteria],
      target.answers[criteria],
    );
  }

  // NOTE: this doesn't work because the label ids are different
  // there needs to be a way to map between labels on taxonomies
  // unless they both used the same taxonomy under the hood?
  //
  // if (criteria && typeof criteria === "object") {
  //   if ("inverse" in criteria && Array.isArray(criteria.inverse)) {
  //     return compareProfileValue(
  //       source.answers[criteria.inverse[0]],
  //       target.answers[criteria.inverse[1]],
  //     );
  //   }
  // }

  console.error("unknown criteria", criteria);
  return false;
}

function compareProfileValue(user: unknown, target: unknown) {
  if (typeof user === "string" && typeof target === "string") {
    return user === target;
  }
  if (Array.isArray(user) && Array.isArray(target)) {
    return user.some((v) => target.includes(v));
  }
  return false;
}

function match(details: ApiEventDetails, profile: ApiEventAttendee) {
  const fields = details.event.metadata.match_fields ?? null;
  if (!Array.isArray(fields)) return false;
  if (!details.profile) return false;
  if (details.profile.user_id === profile.user_id) return false;

  return fields.every((field: unknown) => {
    return compareProfiles(field, details.profile!, profile);
  });
}

function byAttendeeName(a: ApiEventAttendee, b: ApiEventAttendee) {
  return a.name.localeCompare(b.name);
}

const people = computed(() => {
  let everyone: ApiEventAttendee[] = [];
  let targets: ApiEventAttendee[] = [];
  let met: ApiEventAttendee[] = [];

  if (!details.value) {
    return { everyone, targets, met };
  }

  const metList = new Set(
    details.value.connections
      .filter((c) => c.kind === "met")
      .map((c) => c.target_id),
  );

  met = details.value.attendees.filter((a) => metList.has(a.user_id));

  targets = details.value.attendees
    .filter((profile) => !metList.has(profile.user_id))
    .filter((profile) => match(details.value!, profile));

  const targetList = new Set(targets.map((t) => t.user_id));

  everyone = details.value.attendees.filter(
    (a) =>
      !metList.has(a.user_id) &&
      !targetList.has(a.user_id) &&
      a.user_id !== auth.value.profile?.user.id,
  );

  everyone.sort(byAttendeeName);
  targets.sort(byAttendeeName);
  met.sort(byAttendeeName);

  return { everyone, targets, met };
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
  <EventLanding
    v-if="auth.loaded && !auth.profile && details"
    :details="details"
    :slug="props.event_slug"
  />

  <EventRegister
    v-else-if="auth.loaded && auth.profile && !isAttending && details"
    :details="details"
    :slug="props.event_slug"
  />

  <MainLayout v-else-if="details && auth.profile && isAttending">
    <stack-layout space="s3">
      <stack-layout space="s1">
        <header class="pageHeader">
          <h1>{{ details.event.name }}</h1>
          <EventSubtitle :details="details" />
        </header>

        <ConnectCallout :event="event_slug" />

        <details class="eventDetail">
          <summary>{{ text("event_detail.info_summary") }}</summary>
          <div class="flow" v-html="details.event.content"></div>
        </details>
      </stack-layout>

      <section class="flow" v-if="people.met.length > 0">
        <div class="pageHeader">
          <h2>{{ text("event_detail.met_heading") }}</h2>
          <p>{{ text("event_detail.met_text") }}</p>
        </div>

        <stack-layout>
          <ProfileRow
            v-for="person in people.met"
            :profile="person"
            :event="details.event"
            :to="profileRoute(person)"
          />
        </stack-layout>
      </section>

      <section class="flow">
        <div class="pageHeader">
          <h2>{{ text("event_detail.targets_heading") }}</h2>
          <p>{{ text("event_detail.targets_text") }}</p>
        </div>

        <blockquote v-if="people.targets.length === 0">
          {{ text("event_detail.no_targets") }}
        </blockquote>

        <list-layout>
          <ProfileRow
            v-for="person in people.targets"
            :profile="person"
            :event="details.event"
            :to="profileRoute(person)"
          />
        </list-layout>
      </section>

      <section class="flow">
        <div class="pageHeader">
          <h2>{{ text("event_detail.attendees_heading") }}</h2>
          <p>{{ text("event_detail.attendees_text") }}</p>
        </div>

        <blockquote v-if="people.everyone.length === 0">
          {{ text("event_detail.no_attendees_text") }}
        </blockquote>

        <list-layout>
          <ProfileRow
            v-for="person in people.everyone"
            :profile="person"
            :event="details.event"
            :to="profileRoute(person)"
          />
        </list-layout>
      </section>

      <!-- <section class="flow" v-if="details.profile">
          <h2>My profile</h2>
          <p>Here is your profile for the event</p>
          <ProfileAnswers :details="details" :profile="details.profile" />
        </section> -->
    </stack-layout>
  </MainLayout>
</template>

<style>
.eventDetail {
  background-color: var(--meetr-white);
}
</style>
