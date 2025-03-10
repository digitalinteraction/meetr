<script lang="ts" setup>
import { computed } from "vue";
import MainLayout from "../components/main-layout.vue";
import { parseHashParams, useAuth, useEventDetails, useI18n } from "../lib.ts";
import QrCode from "qrcodejs";
import { useRoute, useRouter } from "vue-router";

const props = defineProps<{ event_slug: string; user_id: string | number }>();

const { details } = useEventDetails(() => props.event_slug);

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

  return QrCode.render("svg-uri", QrCode.generate(fullUrl.toString()));
});

const auth = useAuth();
const route = useRoute();

const token = computed(() => {
  const token = parseHashParams(route)?.get("token") ?? null;
  return token ? atob(token) : null;
});
</script>

<template>
  <MainLayout>
    <stack-layout space="s3">
      <section class="flow">
        <h1>{{ text("title") }}</h1>
        <p>{{ text("text") }}</p>
      </section>

      <section v-if="token">
        <cluster-layout>
          <button>MATCH</button>
        </cluster-layout>
      </section>
    </stack-layout>

    <section v-if="!token">
      <img :src="qr" />
    </section>

    <pre>{{ auth.profile?.matchToken }}</pre>
  </MainLayout>
</template>
