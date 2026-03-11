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
  type ApiEventDetails,
  type ApiProfile,
  type ApiUserEventMap,
  JsonEventSource,
} from "../api.ts";
import { useI18n, usePeriodic } from "../lib.ts";
import LoadingSpinner from "./loading-spinner.vue";
import PersonRow from "./person-row.vue";
import SimpleIcon from "./simple-icon.vue";

const props = defineProps<{
  details: ApiEventDetails;
  profile: ApiProfile;
  token?: string;
}>();

const matching = defineModel<boolean>("active");

const emit = defineEmits<{ (e: "match", userId: number): void }>();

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

const stream = shallowRef<JsonEventSource<ApiUserEventMap>>();
onMounted(() => {
  stream.value = apiClient.streamUserEvents();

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
    if (otherPerson.value) emit("match", otherPerson.value.id);
  });
});
onUnmounted(() => {
  stream.value?.close();
  stream.value = undefined;
});

async function emitMatch(target: string) {
  await new Promise((r) => setTimeout(r, 2_000));

  if (!confirmation.value.self || !confirmation.value.other) return;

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

async function confirm(value: boolean) {
  if (!otherPerson.value) return;
  confirmation.value.self = value;
  await emitConfirm(otherPerson.value.token, value);
  if (value) await checkMatch();
}

async function onConfirm() {
  await confirm(true);
}

async function onCancel() {
  await confirm(false);
}

async function onToggle() {
  await confirm(!confirmation.value.self);
}

const otherPersonClasses = ref();

async function onWobble() {
  if (otherPersonClasses.value) return;
  otherPersonClasses.value = "wobble";
  await new Promise((r) => setTimeout(r, 500));
  otherPersonClasses.value = undefined;
}

const text = useI18n("mutual_match");
</script>

<template>
  <stack-layout space="s1">
    <p v-if="otherUser">{{ text("text") }}</p>
    <switcher-layout justify="space-between" limit="2" v-if="otherUser">
      <div
        class="matchBox"
        :data-matched="confirmation.self || undefined"
        @click="onToggle"
      >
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

      <div
        class="matchBox"
        :data-matched="confirmation.other || undefined"
        @click="onWobble"
        :class="otherPersonClasses"
      >
        <PersonRow
          :avatar="otherUser.avatar_url"
          :title="otherUser.name"
          :subtitle="otherUser.role"
        >
          <template #before>
            <SimpleIcon
              v-if="confirmation.other"
              name="heart"
              label="matched"
            />
            <SimpleIcon v-else name="cancel" label="not matched" />
          </template>
        </PersonRow>
      </div>
    </switcher-layout>

    <cluster-layout v-if="otherUser" align="center">
      <button v-if="!confirmation.self" @click="onConfirm">
        {{ text("match_action") }}
      </button>
      <button v-if="confirmation.self" @click="onCancel">
        {{ text("cancel_action") }}
      </button>

      <cluster-layout
        space="s-2"
        v-if="confirmation.self && confirmation.other"
      >
        <LoadingSpinner />
        <span>{{ text("confirming") }}</span>
      </cluster-layout>
    </cluster-layout>
  </stack-layout>
</template>

<style>
.matchBox {
  padding: var(--s-1);
  border-radius: var(--s-3);
  background-color: #dd4343;
  color: white !important;
  --color: white;
  transition: background-color 300ms ease;
  cursor: pointer;
}
.matchBox[data-matched] {
  background-color: green;
  color: white;
  --color: white;
}
.matchBox svg {
  animation: grow-shrink 800ms ease-in-out;
  z-index: 1;
}
.matchBox.wobble {
  animation: wobble 120ms linear infinite;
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
@keyframes wobble {
  0%,
  100% {
    transform: translate(-3px);
  }
  50% {
    transform: translateX(3px);
  }
}
</style>
