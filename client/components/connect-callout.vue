<script lang="ts" setup>
import { computed } from "vue";
import { useI18n } from "../lib.ts";
import SvgIcon from "./svg-icon.vue";

const props = defineProps<{ event: string }>();

const text = useI18n();

const shareRoute = computed(() => ({
  name: "match",
  params: { event_slug: props.event_slug },
}));
</script>

<template>
  <div class="connectCallout">
    <stack-layout space="s-1">
      <h3>{{ text("connect_callout.share_heading") }}</h3>
      <p>{{ text("connect_callout.share_text") }}</p>

      <menu-layout>
        <RouterLink :to="shareRoute" class="as-button is-bright">
          <icon-layout>
            <SvgIcon name="qr-code" />
            <span>
              {{ text("connect_callout.share_action") }}
            </span>
          </icon-layout>
        </RouterLink>
      </menu-layout>
    </stack-layout>
  </div>
</template>

<style>
.connectCallout {
  padding: var(--s1);
  background: var(--gradient-a);
  border-radius: var(--radius-large);
  box-shadow: var(--shadow-a);

  & :is(h1, h2, h3, h4, h5, h6) {
    color: var(--meetr-black);
  }
}
</style>
