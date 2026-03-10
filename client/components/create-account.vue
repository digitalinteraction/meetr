<script lang="ts" setup>
import { computed, ref } from "vue";
import { apiClient, type ApiUser } from "../api.ts";
import { useI18n } from "../lib.ts";
import LoadingSpinner from "./loading-spinner.vue";
import ApiContent from "./api-content.vue";

const text = useI18n();

const emit = defineEmits<{
  (e: "user", user: ApiUser): void;
}>();

const formState = ref<"input" | "working">("input");
const isDisabled = computed(() => formState.value === "working");

async function onSubmit(e: Event) {
  formState.value = "working";

  const data = new FormData(e.target as HTMLFormElement);

  const avatar = data.get("avatar");
  if (avatar instanceof File && avatar.size > 5_000_000) {
    formState.value = "input";
    return alert("File too big");
  }

  const profile = await apiClient.register(data);
  if (!profile) {
    formState.value = "input";
    return alert("Something went wrong, please try again");
  }

  emit("user", profile);
  formState.value = "input";
}

function onReset(e: Event) {
  // ...
}
</script>

<template>
  <stack-layout>
    <section class="flow">
      <h2>{{ text("create_account.title") }}</h2>
      <p>{{ text("create_account.text") }}</p>
    </section>

    <form @submit.prevent="onSubmit" @reset.prevent="onReset">
      <label for="fullName" class="field">
        <span class="field-label">
          {{ text("create_account.name_label") }}
        </span>
        <input
          type="text"
          name="name"
          id="fullName"
          required
          autocomplete="name"
        />
      </label>

      <label for="emailAddress" class="field">
        <span class="field-label">
          {{ text("create_account.email_label") }}
        </span>
        <input
          type="email"
          name="email"
          id="emailAddress"
          required
          autocomplete="email"
        />
      </label>

      <label for="password" class="field">
        <span class="field-label">
          {{ text("create_account.password_label") }}
        </span>
        <input
          type="password"
          name="password"
          id="password"
          required
          autocomplete="new-password"
        />
      </label>

      <label for="profilePic" class="field">
        <span class="field-label">
          {{ text("create_account.avatar_label") }}
        </span>
        <span class="field-hint">
          {{ text("create_account.avatar_hint") }}
        </span>
        <input
          type="file"
          accept="image/png, image/jpeg"
          name="avatar"
          id="profilePic"
          captue="user"
          autocomplete="photo"
          required
        />
      </label>

      <label for="jobRole" class="field">
        <span class="field-label">
          {{ text("create_account.role_label") }}
        </span>
        <input type="text" name="role" id="jobRole" required />
      </label>

      <label for="biography" class="field">
        <span class="field-label">
          {{ text("create_account.bio_label") }}
        </span>
        <textarea name="bio" id="biography" cols="5" required></textarea>
      </label>

      <div class="consentText">
        <ApiContent slug="consent">
          {{ text("create_account.consent_text") }}
        </ApiContent>
      </div>

      <label class="checkbox" for="consent">
        <input type="checkbox" id="consent" name="consent" required />
        <span>{{ text("create_account.consent_action") }}</span>
      </label>

      <cluster-layout space="s-1">
        <button type="submit" :disabled="isDisabled">
          <cluster-layout align="center" space="s-2">
            <LoadingSpinner v-if="isDisabled" />
            {{ text("create_account.submit_action") }}
          </cluster-layout>
        </button>
        <!-- <button type="reset">
          {{ text("create_account.reset_action") }}
        </button> -->
      </cluster-layout>
    </form>
  </stack-layout>
</template>

<style>
.consentText {
  font-size: 0.8rem;
  margin-block-start: var(--s0);
  margin-block-end: calc(var(--s-2) * -1);
}
</style>
