<script lang="ts" setup>
import { onMounted, ref, watchEffect } from "vue";
import { useRoute } from "vue-router";

import { apiClient } from "../api.ts";
import MainLayout from "../components/main-layout.vue";
import { appConfig } from "../config.ts";
import { useAuth, useI18n } from "../lib.ts";

const text = useI18n("login");

const error = ref<string>();
const route = useRoute();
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

function finish() {
  const redir =
    getRedirect(route.query.redirect) ?? new URL("", appConfig.SELF_URL);
  location.href = redir.href;
}
</script>

<template>
  <MainLayout>
    <stack-layout>
      <section class="section">
        <h1>{{ text("title") }}</h1>
        <p>{{ text("text") }}</p>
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

        <cluster-layout>
          <button type="submit">
            {{ text("submit_action") }}
          </button>
        </cluster-layout>

        <hr />

        <p>
          <RouterLink :to="forgotRoute">
            {{ text("forgot_action") }}
          </RouterLink>
        </p>
      </form>
    </stack-layout>
  </MainLayout>
</template>
