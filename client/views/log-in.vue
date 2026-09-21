<script lang="ts" setup>
import { computed, ref, watchEffect } from "vue";
import { useRoute, useRouter } from "vue-router";

import { apiClient, type ApiEventDetails } from "../api.ts";
import SlimLayout from "../components/slim-layout.vue";
import { appConfig } from "../config.ts";
import { useAuth, useI18n } from "../lib.ts";
import { eventRoute, registerRoute } from "../router.ts";
import InlineEvent from "../components/inline-event.vue";
import SvgIcon from "../components/svg-icon.vue";

const text = useI18n("login");

const error = ref<string>();
const route = useRoute();
const router = useRouter();
const auth = useAuth();

const forgotRoute = {
  name: "forgot",
};

// Automatically finish if already logged in
watchEffect(() => {
  if (auth.value.profile) finish();
});

function getRedirect(input: any) {
  if (typeof input !== "string") return null;
  const url = new URL(input, appConfig.SELF_URL);
  if (!url.href.startsWith(appConfig.SELF_URL)) return null;
  return url;
}

async function onSubmit(e: Event) {
  error.value = undefined;

  const data = new FormData(e.target as HTMLFormElement);
  const success = await apiClient.login(data);

  if (success) {
    finish();
  } else {
    error.value = "Incorrect log in details, please try again";
  }
}

const eventId = computed(() => {
  return typeof route.query.event === "string" ? route.query.event : null;
});

const event = ref<ApiEventDetails | null>(null);
watchEffect(async () => {
  if (!eventId.value) return;
  event.value = await apiClient.getEvent(eventId.value);
});

const registerURL = computed(() => {
  if (!eventId.value) return null;
  return {
    ...registerRoute(eventId.value),
    query: route.query,
  };
});

function finish() {
  const redir =
    getRedirect(route.query.redirect) ?? new URL("", appConfig.SELF_URL);
  location.href = redir.href;
}

// TODO: this is a hack
function goToEvent(event: string) {
  router.push(eventRoute(event));
}
</script>

<template>
  <SlimLayout>
    <stack-layout space="s2">
      <InlineEvent
        :details="event"
        v-if="event"
        @click="goToEvent(event.event.slug)"
      />

      <section class="section">
        <h2>{{ text("title") }}</h2>
        <p>
          {{ text("text") }}
          <RouterLink :to="registerURL" v-if="registerURL">
            {{ text("register_action") }}
          </RouterLink>
        </p>
      </section>

      <form @submit.prevent="onSubmit">
        <p v-if="error" class="formIssue">{{ error }}</p>
        <label for="emailAddress" class="field">
          <span class="field-label"> {{ text("email_label") }} </span>
          <span class="field-hint"> {{ text("email_hint") }} </span>
          <input type="email" name="emailAddress" id="emailAddress" />
        </label>
        <label for="password" class="field">
          <span class="field-label"> {{ text("password_label") }} </span>
          <span class="field-hint"> {{ text("password_hint") }} </span>
          <input type="password" name="password" id="password" />
        </label>

        <menu-layout>
          <button type="submit" class="is-long">
            <icon-layout>
              {{ text("submit_action") }}
            </icon-layout>
          </button>
        </menu-layout>
      </form>

      <p>
        <RouterLink :to="forgotRoute">
          {{ text("forgot_action") }}
        </RouterLink>
      </p>
    </stack-layout>
  </SlimLayout>
</template>
