<script lang="ts" setup>
import { computed, ref } from "vue";
import { apiClient, ApiError, type ApiUser } from "../api.ts";
import { useI18n } from "../lib.ts";
import LoadingSpinner from "./loading-spinner.vue";
import ApiContent from "./api-content.vue";
import { useRoute } from "vue-router";
import { loginRoute } from "../router.ts";

const text = useI18n();

const emit = defineEmits<{
  (e: "user", user: ApiUser): void;
}>();

const props = defineProps<{ eventSlug: string | null }>();

const loginURL = computed(() => {
  return loginRoute(props.eventSlug);
});

const errorCode = ref<string>();
const formState = ref<"input" | "working">("input");
const isDisabled = computed(() => formState.value === "working");

const errorText = computed(() => {
  if (!errorCode.value) return undefined;

  if (errorCode.value === "bad_avatar") {
    return text("create_account.error_avatar");
  }
  if (errorCode.value === "already_exists") {
    return text("create_account.error_exists");
  }
  return text("create_account.error_generic");
});

async function onSubmit(e: Event) {
  formState.value = "working";
  errorCode.value = undefined;

  const data = new FormData(e.target as HTMLFormElement);

  const avatar = data.get("avatar");
  if (avatar instanceof File && avatar.size > 20_000_000) {
    formState.value = "input";
    errorCode.value = "bad_avatar";
    return;
  }

  const profile = await apiClient.register(data);
  if (profile instanceof ApiError) {
    formState.value = "input";
    errorCode.value = profile.code;
    return;
  }

  emit("user", profile);
  formState.value = "input";
}

const avatar = ref<string>();
function onPicture(event: Event) {
  const input = event.target as HTMLInputElement;
  if (avatar.value) URL.revokeObjectURL(avatar.value);
  if (input.files?.[0] instanceof File) {
    avatar.value = URL.createObjectURL(input.files[0]);
  }
}
</script>

<template>
  <stack-layout space="s2">
    <section class="flow">
      <header class="pageHeader">
        <h1>{{ text("create_account.title") }}</h1>
        <p>
          {{ text("create_account.text") }}
          <RouterLink v-if="loginURL" :to="loginURL">
            {{ text("create_account.login_action") }}
          </RouterLink>
        </p>
      </header>

      <p class="formIssue" v-if="errorText">
        {{ errorText }}
        <RouterLink v-if="errorCode === 'already_exists'" :to="loginURL">
          {{ text("create_account.login_action") }}
        </RouterLink>
      </p>
    </section>

    <form @submit.prevent="onSubmit">
      <cluster-layout align="center" justify="stretch" space="s-1">
        <img v-if="avatar" :src="avatar" class="avatarPreview" />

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
            @input="onPicture"
          />
        </label>
      </cluster-layout>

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

      <label for="biography" class="field">
        <span class="field-label">
          {{ text("create_account.bio_label") }}
        </span>
        <textarea name="bio" id="biography" cols="5" required></textarea>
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

      <div class="consentText">
        <ApiContent slug="consent">
          {{ text("create_account.consent_text") }}
        </ApiContent>
      </div>

      <label class="checkbox" for="consent">
        <input type="checkbox" id="consent" name="consent" required />
        <span>{{ text("create_account.consent_action") }}</span>
      </label>

      <menu-layout space="s-1">
        <button type="submit" :disabled="isDisabled">
          <icon-layout>
            <LoadingSpinner v-if="isDisabled" />
            {{ text("create_account.submit_action") }}
          </icon-layout>
        </button>
      </menu-layout>
    </form>
  </stack-layout>
</template>

<style>
.consentText {
  font-size: 0.8rem;
  margin-block-start: var(--s0);
  margin-block-end: calc(var(--s-2) * -1);
}

.avatarPreview {
  width: 4em;
  height: 4em;
  border-radius: var(--radius-circle);
}

.field[for="profilePic"] {
  flex: 1;
}
</style>
