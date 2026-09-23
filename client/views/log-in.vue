<script lang="ts" setup>
import { computed, ref, watchEffect } from "vue";
import { useRoute, useRouter } from "vue-router";

import { apiClient, type ApiEventDetails } from "../api.ts";
import SlimLayout from "../components/slim-layout.vue";
import { appConfig } from "../config.ts";
import { useAuth, useEventDetails, useI18n } from "../lib.ts";
import { eventRoute, homeRoute, registerRoute } from "../router.ts";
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

const event = computed(() => {
  return typeof route.query.event === "string" ? route.query.event : null;
});

const { details } = useEventDetails(() => event.value);

const registerURL = computed(() => {
  if (!event.value) return null;
  return {
    ...registerRoute(event.value),
    query: route.query,
  };
});

function finish() {
  if (event.value) {
    router.replace(registerRoute(event.value));
  } else {
    router.replace(homeRoute());
  }
}
</script>

<template>
  <SlimLayout>
    <stack-layout space="s2">
      <InlineEvent :details="details" v-if="details" interactive />

      <header class="pageHeader">
        <h1>{{ text("title") }}</h1>
        <p>
          {{ text("text") }}
          <RouterLink :to="registerURL" v-if="registerURL">
            {{ text("register_action") }}
          </RouterLink>
        </p>
      </header>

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

      <div class="flow">
        <p>
          <RouterLink :to="forgotRoute">
            {{ text("forgot_action") }}
          </RouterLink>
        </p>
      </div>
    </stack-layout>
  </SlimLayout>
</template>
