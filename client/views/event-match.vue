<script lang="ts" setup>
import QrCode from "qrcodejs";
import { computed, ref, watchEffect } from "vue";
import { useRoute, useRouter } from "vue-router";
import ApiContent from "../components/api-content.vue";
import MainLayout from "../components/main-layout.vue";
import MutialMatch from "../components/mutial-match.vue";
import PersonRow from "../components/person-row.vue";
import SvgIcon from "../components/svg-icon.vue";
import {
  parseHashParams,
  useAuth,
  useEventDetails,
  useI18n,
  useInteger,
} from "../lib.ts";

const props = defineProps<{ event_slug: string; user_id?: string | number }>();

const { details, fetchDetails } = useEventDetails(() => props.event_slug);

// TODO: see if already matched
// TODO: generate QR with user's match token (should that be a prop / hash param here?)
// TODO: a server socker to update the other user's client?

const router = useRouter();
const text = useI18n("match");

const qr = computed(() => {
  if (!auth.value.profile) return null;

  const url = router.resolve({
    name: "match",
    params: {
      event_slug: props.event_slug,
      user_id: auth.value.profile.user.id,
    },
    hash:
      "#" +
      new URLSearchParams({
        token: auth.value.profile.matchToken,
      }).toString(),
  });
  const fullUrl = new URL(url.href, location.origin);
  console.log(fullUrl.toString());

  return QrCode.render(
    "svg-uri",
    QrCode.generate(fullUrl.toString(), { quiet: 0 }),
  );
});

const auth = useAuth();
const route = useRoute();

watchEffect(() => {
  if (auth.value.loaded && !auth.value.profile) {
    router.push({
      name: "login",
      query: {
        redirect: route.fullPath,
      },
    });
  }
});

const urlToken = computed(() => {
  return parseHashParams(route)?.get("token") ?? undefined;
});

const matching = ref(false);

const userId = useInteger(() => props.user_id);

const attendee = computed(() => {
  if (!userId.value) return undefined;
  return details.value?.attendees.find((a) => a.user_id == userId.value);
});

const match = computed(() => {
  if (!userId.value) return undefined;
  return details.value?.met.find((c) => c.id === userId.value);
});

const eventRoute = computed(() => ({
  name: "event",
  params: { event_slug: props.event_slug },
}));

watchEffect(() => {
  if (match.value) onMatch(match.value.id);
});

async function onMatch(userId: number) {
  await fetchDetails();

  matching.value = false;

  router.push({
    name: "profile",
    params: { event_slug: props.event_slug, user_id: userId },
  });
}
</script>

<template>
  <MainLayout v-if="details && auth.profile">
    <stack-layout space="s3">
      <p class="backButton">
        <RouterLink :to="eventRoute">
          <icon-layout space="s-3">
            <SvgIcon name="left" />
            <span>{{ text("back") }}</span>
          </icon-layout>
        </RouterLink>
      </p>

      <section class="flow">
        <h1>{{ text("title") }}</h1>
        <p>{{ text("text") }}</p>

        <PersonRow
          v-if="attendee"
          :avatar="attendee.avatar_url"
          :title="attendee.name"
          :subtitle="attendee.role"
        />
      </section>

      <section class="flow" v-if="!match && !matching">
        <ApiContent slug="match" />
      </section>

      <section v-if="!match && !matching && qr" class="qrCode">
        <frame-layout ratio="1:1">
          <img :src="qr" />
        </frame-layout>
      </section>

      <MutialMatch
        v-if="!match"
        :details="details"
        :profile="auth.profile"
        :token="urlToken"
        v-model:active="matching"
        @match="onMatch"
      />
    </stack-layout>
  </MainLayout>
</template>

<style>
@media (prefers-color-scheme: dark) {
  .qrCode {
    padding: var(--s2);
    background: white;
  }
}
</style>
