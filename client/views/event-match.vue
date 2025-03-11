<script lang="ts" setup>
import QrCode from "qrcodejs";
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import ApiContent from "../components/api-content.vue";
import MainLayout from "../components/main-layout.vue";
import MutialMatch from "../components/mutial-match.vue";
import { parseHashParams, useAuth, useEventDetails, useI18n } from "../lib.ts";

const props = defineProps<{ event_slug: string; user_id: string | number }>();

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

const urlToken = computed(() => {
  return parseHashParams(route)?.get("token") ?? undefined;
});

const matching = ref(false);

const match = computed(() =>
  details.value?.connections.find(
    (c) =>
      c.target_id === parseInt(props.user_id as string) && c.kind === "met",
  ),
);

async function onMatch() {
  await fetchDetails();

  console.log(details.value?.connections);

  console.log("match", match.value);

  matching.value = false;
}
</script>

<template>
  <MainLayout v-if="details && auth.profile">
    <stack-layout space="s3">
      <section class="flow">
        <h1>{{ text("title") }}</h1>
        <p>{{ text("text") }}</p>
      </section>

      <section class="flow" v-if="!match && !matching">
        <ApiContent slug="match" />
      </section>

      <section v-if="!match && !matching && qr">
        <img :src="qr" />
      </section>

      <MutialMatch
        v-if="!match"
        :details="details"
        :profile="auth.profile"
        :token="urlToken"
        v-model:active="matching"
        @match="onMatch"
      />

      <section class="flow" v-if="match">
        <h2>ITS A MATCH</h2>
        <pre>{{ match }}</pre>
      </section>
    </stack-layout>
  </MainLayout>
</template>
