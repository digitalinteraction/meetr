<script lang="ts" setup>
import { apiClient, ApiUser } from "../api.ts";
import { useAuth, useI18n } from "../lib.ts";

const text = useI18n();

const emit = defineEmits<{
  (e: "user", user: ApiUser): void;
}>();

async function onSubmit(e: Event) {
  const data = new FormData(e.target as HTMLFormElement);

  const avatar = data.get("avatar");
  if (avatar instanceof File && avatar.size > 5_000_000) {
    return alert("File too big");
  }

  const profile = await apiClient.register(data);
  if (!profile) {
    return alert("Something went wrong, please try again");
  }

  emit("user", profile);
}

function onReset(e: Event) {
  // ...
}
</script>

<template>
  <section class="flow">
    <h2>{{ text("create_account.title") }}</h2>
    <p>{{ text("create_account.text") }}</p>
  </section>

  <form @submit.prevent="onSubmit" @reset.prevent="onReset">
    <label for="fullName" class="field">
      <span class="field-label">
        {{ text("create_account.name_label") }}
      </span>
      <input type="text" name="name" id="fullName" required />
    </label>

    <label for="emailAddress" class="field">
      <span class="field-label">
        {{ text("create_account.email_label") }}
      </span>
      <input type="email" name="email" id="emailAddress" required />
    </label>

    <label for="password" class="field">
      <span class="field-label">
        {{ text("create_account.password_label") }}
      </span>
      <input type="password" name="password" id="password" required />
    </label>

    <label for="profilePic" class="field">
      <span class="field-label">
        {{ text("create_account.avatar_label") }}
      </span>
      <input
        type="file"
        accept="image/png, image/jpeg"
        name="avatar"
        id="profilePic"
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

    <cluster-layout space="s-1">
      <button type="submit">
        {{ text("create_account.submit_action") }}
      </button>
      <!-- <button type="reset">
        {{ text("create_account.reset_action") }}
      </button> -->
    </cluster-layout>
  </form>
</template>
