<script lang="ts" setup>
import { useRoute } from "vue-router";
import MainLayout from "../components/main-layout.vue";
import { computed, ref } from "vue";
import { useI18n } from "../lib.ts";
import { apiClient } from "../api.ts";

const route = useRoute();
const text = useI18n("forgot");

const formState = ref<"input" | "working" | "complete">("input");

const isComplete = computed(() => formState.value === "complete");
const isWorking = computed(() => formState.value === "working");

const loginRoute = { name: "login" };

const token = computed(() => {
  try {
    if (!route.hash) return null;
    const params = new URLSearchParams(route.hash.slice(1));
    const token = params.get("token");
    return token ? atob(token) : null;
  } catch {
    return null;
  }
});

async function onSubmitRequest(e: Event) {
  formState.value = "working";

  const data = new FormData(e.target as HTMLFormElement);

  const ok = await apiClient.forgot(data);
  if (!ok) alert("Something went wrong");

  formState.value = ok ? "complete" : "input";
}

async function onSubmitPassword(e: Event) {
  formState.value = "working";

  const data = new FormData(e.target as HTMLFormElement);
  console.log(data);

  const ok = await apiClient.reset(data);
  if (!ok) alert("Something went wrong");

  formState.value = true ? "complete" : "input";
}

function onDismiss() {
  formState.value = "input";
}
</script>

<template>
  <MainLayout>
    <stack-layout>
      <section class="flow">
        <h1>{{ text("title") }}</h1>
        <p>{{ text("text") }}</p>
      </section>

      <template v-if="!token">
        <div v-if="isComplete" class="formComplete flow">
          <p>{{ text("sent_message") }}</p>
          <cluster-layout>
            <button @click="onDismiss">
              {{ text("dismiss_action") }}
            </button>
          </cluster-layout>
        </div>
        <form v-else @submit.prevent="onSubmitRequest">
          <label for="emailAddress" class="field">
            <span class="field-label">{{ text("email_label") }}</span>
            <span class="field-hint">{{ text("email_hint") }}</span>
            <input
              type="email"
              name="emailAddress"
              id="emailAddress"
              required
            />
          </label>

          <cluster-layout>
            <button type="submit" :disabled="isComplete">
              {{ text("submit_action") }}
            </button>
          </cluster-layout>
        </form>
      </template>

      <template v-if="token">
        <div v-if="isComplete" class="formComplete flow">
          <p>{{ text("reset_message") }}</p>
          <p>
            <RouterLink :to="loginRoute">
              {{ text("login_action") }}
            </RouterLink>
          </p>
        </div>

        <form v-else @submit.prevent="onSubmitPassword">
          <input type="hidden" :value="token" name="token" />

          <label for="emailAddress" class="field">
            <span class="field-label">{{ text("email_label") }}</span>
            <span class="field-hint">{{ text("email_hint") }}</span>
            <input
              type="email"
              name="emailAddress"
              id="emailAddress"
              required
            />
          </label>

          <label for="password" class="field">
            <span class="field-label">{{ text("password_label") }}</span>
            <span class="field-hint">{{ text("password_hint") }}</span>
            <input type="password" name="password" id="password" required />
          </label>

          <cluster-layout>
            <button type="submit" :disabled="isComplete">
              {{ text("submit_action") }}
            </button>
          </cluster-layout>
        </form>
      </template>
    </stack-layout>
  </MainLayout>
</template>
