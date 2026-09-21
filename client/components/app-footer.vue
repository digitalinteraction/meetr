<script lang="ts" setup>
const appName = __APP_NAME__;
const appVersion = __APP_VERSION__;
</script>

<template>
  <footer class="appFooter">
    <cluster-layout space="s-2" align="center" justify="center">
      <span>
        Made by <a href="https://openlab.ncl.ac.uk">Open Lab</a> for
      </span>
      <a href="https://northfutures.org">
        <picture>
          <source
            media="(prefers-color-scheme: dark)"
            srcset="/nf-logo-light.png"
          />
          <img height="24" src="/nf-logo-dark.png" />
        </picture>
      </a>
      <span class="appInfo">v{{ appVersion }}</span>
    </cluster-layout>
  </footer>
</template>

<style>
.appFooter {
  text-align: center;
  font-style: italic;
  opacity: 0.8;
  padding: 1em;
  font-size: var(--size-s);

  & img {
    height: 1.2em;
  }
}
.appInfo {
  font-family: var(--font-mono);
  font-style: normal;
  font-size: 0.8em;
  opacity: 0.8;
}
</style>
