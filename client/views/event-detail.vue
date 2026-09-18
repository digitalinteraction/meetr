<script lang="ts" setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import type { ApiEventAttendee, ApiEventDetails } from "../api.ts";
import { useAuth, useEventDetails, useI18n, usePeriodic } from "../lib.ts";

import MainLayout from "../components/main-layout.vue";
import ProfileAnswers from "../components/profile-answers.vue";
import ProfileRow from "../components/profile-row.vue";
import SvgIcon from "../components/svg-icon.vue";
import EventCard from "../components/event-card.vue";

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

const shareRoute = computed(() => ({
  name: "match",
  params: { event_slug: props.event_slug },
}));
</script>

<template>
  <MainLayout v-if="details && auth.loaded">
    <stack-layout space="s3">
      <section v-if="!auth.profile || !isAttending" class="flow">
        <h2>{{ text("event_detail.about_heading") }}</h2>
        <p>{{ text("event_detail.about_text") }}</p>
      </section>

      <EventCard :event="details.event" />

      <section class="flow">
        <h2>{{ details.event.name }}</h2>
        <div class="flow" v-html="details.event.content"></div>

        <cluster-layout v-if="auth.profile && isAttending">
          <RouterLink :to="shareRoute" class="button">
            <icon-layout>
              <SvgIcon name="share" />
              {{ text("event_detail.share_action") }}
            </icon-layout>
          </RouterLink>
        </cluster-layout>
      </section>

      <!-- Not authenticated -->
      <template v-if="!auth.profile">
        <!--
          Register form
        -->
        <section class="flow">
          <h3>{{ text("event_detail.register_heading") }}</h3>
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
          <h3>{{ text("event_detail.login_heading") }}</h3>
          <p>{{ text("event_detail.login_text") }}</p>
          <p>
            <RouterLink :to="loginRoute" class="button">{{
              text("event_detail.login_action")
            }}</RouterLink>
          </p>
        </section>
      </template>

      <template v-else-if="auth.profile && isAttending">
        <section class="flow" v-if="people.met.length > 0">
          <h2>{{ text("event_detail.met_heading") }}</h2>
          <p>{{ text("event_detail.met_text") }}</p>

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
          <h2>{{ text("event_detail.targets_heading") }}</h2>
          <p>{{ text("event_detail.targets_text") }}</p>

          <blockquote v-if="people.targets.length === 0">
            {{ text("event_detail.no_targets") }}
          </blockquote>

          <stack-layout>
            <ProfileRow
              v-for="person in people.targets"
              :profile="person"
              :event="details.event"
              :to="profileRoute(person)"
            />
          </stack-layout>
        </section>

        <section class="flow">
          <h2>{{ text("event_detail.attendees_heading") }}</h2>
          <p>{{ text("event_detail.attendees_text") }}</p>

          <blockquote v-if="people.everyone.length === 0">
            {{ text("event_detail.no_attendees_text") }}
          </blockquote>

          <stack-layout>
            <ProfileRow
              v-for="person in people.everyone"
              :profile="person"
              :event="details.event"
              :to="profileRoute(person)"
            />
          </stack-layout>
        </section>

        <section class="flow" v-if="details.profile">
          <h2>My profile</h2>
          <p>Here is your profile for the event</p>
          <ProfileAnswers :details="details" :profile="details.profile" />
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
