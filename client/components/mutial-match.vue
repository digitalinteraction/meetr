<script lang="ts" setup>
import {
  computed,
  onMounted,
  onUnmounted,
  ref,
  shallowRef,
  watchEffect,
} from "vue";
import {
  apiClient,
  ApiEventDetails,
  ApiProfile,
  ApiUserEventMap,
  JsonEventSource,
} from "../api.ts";
import { usePeriodic } from "../lib.ts";
import PersonRow from "./person-row.vue";
import SimpleIcon from "./simple-icon.vue";

const props = defineProps<{
  details: ApiEventDetails;
  profile: ApiProfile;
  token?: string;
}>();

const matching = defineModel<boolean>("active");

const emit = defineEmits<{ (e: "match"): void }>();

interface OtherPerson {
  id: number;
  token: string;
}

const otherPerson = ref<OtherPerson>();
const otherUser = computed(() => {
  if (!otherPerson.value) return undefined;
  return props.details.attendees.find(
    (a) => a.user_id === otherPerson.value?.id,
  );
});

const match = ref();

const stream = shallowRef<JsonEventSource<ApiUserEventMap>>();
onMounted(() => {
  stream.value = apiClient.streamUserEvents();

  // stream.value.addEventListener("message", (event) => {
  //   console.log("message", JSON.parse(event.data));
  // });
  // stream.value.addEventListener("join", (event) => {
  //   const { token } = JSON.parse(event.data);
  //   console.log("join token=%o", token);
  //   receivedToken.value = token;
  // });
  // stream.value.addEventListener("ping", (event) => {
  //   console.log("ping", JSON.parse(event.data));
  // });

  stream.value.addJsonListener("join", (payload) => {
    if (!props.token) emitJoin(payload.token);
    otherPerson.value = payload;
    matching.value = true;
  });

  stream.value.addJsonListener("confirm", async (payload) => {
    confirmation.value.other = payload.value;
    await checkMatch();
  });

  stream.value.addJsonListener("match", () => {
    emit("match");
  });
});
onUnmounted(() => {
  stream.value?.close();
  stream.value = undefined;
});

async function emitMatch(target: string) {
  console.log("MATCH", target);

  await apiClient.match(target);
  await apiClient.sendUserEvent(target, {
    kind: "match",
  });
  emit("match");
}

async function emitJoin(target: string) {
  await apiClient.sendUserEvent(target, {
    kind: "join",
    id: props.profile.user.id,
    token: props.profile.matchToken,
  });
}

async function emitConfirm(target: string, value: boolean) {
  await apiClient.sendUserEvent(target, {
    kind: "confirm",
    value,
  });
}

async function checkMatch() {
  if (confirmation.value.self && confirmation.value.other && props.token) {
    emitMatch(props.token);
  }
}

watchEffect(() => {
  if (props.token) emitJoin(props.token);
});
usePeriodic(5_000, () => {
  if (props.token) emitJoin(props.token);
  if (otherPerson.value) {
    emitConfirm(otherPerson.value.token, confirmation.value.self);
  }
});

const confirmation = ref({
  self: false,
  other: false,
});

async function onConfirm() {
  if (!otherPerson.value) return;
  confirmation.value.self = true;
  await emitConfirm(otherPerson.value.token, true);
  await checkMatch();
}

async function onCancel() {
  if (!otherPerson.value) return;
  confirmation.value.self = false;
  await emitConfirm(otherPerson.value.token, false);
  await checkMatch();
}
</script>

<template>
  <switcher-layout justify="space-between" limit="2" v-if="otherUser">
    <div class="matchBox" :data-matched="confirmation.self || undefined">
      <PersonRow
        :avatar="profile.user.avatar_url"
        :title="profile.user.name"
        :subtitle="profile.user.role"
      >
        <template #before>
          <SimpleIcon v-if="confirmation.self" name="heart" label="matched" />
          <SimpleIcon v-else name="cancel" label="not matched" />
        </template>
      </PersonRow>
    </div>

    <div class="matchBox" :data-matched="confirmation.other || undefined">
      <PersonRow
        :avatar="otherUser.avatar_url"
        :title="otherUser.name"
        :subtitle="otherUser.role"
        inverse
      >
        <template #before>
          <SimpleIcon v-if="confirmation.other" name="heart" label="matched" />
          <SimpleIcon v-else name="cancel" label="not matched" />
        </template>
      </PersonRow>
    </div>
  </switcher-layout>

  <cluster-layout>
    <button v-if="!confirmation.self" @click="onConfirm">CONFIRM MATCH</button>
    <button v-if="confirmation.self" @click="onCancel">CANCEL MATCH</button>
  </cluster-layout>
</template>

<style>
.matchBox {
  padding: var(--s-1);
  border-radius: var(--s-3);
  background-color: #dd4343;
  color: white !important;
  --color: white;
  transition: background-color 300ms ease;
}
.matchBox[data-matched] {
  background-color: green;
  color: white;
  --color: white;
}
.matchBox svg {
  animation: grow-shrink 500ms ease-in-out;
  z-index: 1;
}
@keyframes grow-shrink {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.6);
  }
  100% {
    transform: scale(1);
  }
}
</style>
