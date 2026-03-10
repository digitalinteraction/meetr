<script lang="ts" setup>
import { computed } from "vue";

import { apiClient, type ApiMetUser } from "../api.ts";
import { useI18n } from "../lib.ts";
import SvgIcon from "./svg-icon.vue";

const props = defineProps<{ match: ApiMetUser }>();

const text = useI18n("match_details");

const vcardUrl = computed(() => {
  return apiClient.endpoint(`vcard/${props.match.match_token}`).toString();
});

const vcardName = computed(() => `${props.match.match_token}.vcf`);
</script>

<template>
  <stack-layout>
    <div class="matchBox flow" data-matched>
      <h2>{{ text("match_title") }}</h2>
      <dl>
        <dt>{{ text("email_label") }}</dt>
        <dd>
          <a :href="`mailto:${match.email}`">{{ match.email }}</a>
        </dd>
      </dl>
    </div>

    <cluster-layout>
      <a :href="vcardUrl" :download="vcardName" class="button">
        <icon-layout>
          <SvgIcon name="save" />
          {{ text("download_action") }}
        </icon-layout>
      </a>
    </cluster-layout>
  </stack-layout>
</template>
