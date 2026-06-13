<template>
  <Transition name="slide">
    <div v-if="visible" class="notification-bar" :class="type">
      <span class="notif-icon" v-if="type === 'warning'">!</span>
      <span class="notif-text">{{ message }}</span>
      <button class="notif-close" @click="close">&times;</button>
    </div>
  </Transition>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  visible: { type: Boolean, default: false },
  message: { type: String, default: '' },
  type: { type: String, default: 'warning' },
})
const emit = defineEmits(['close'])

function close() {
  emit('close')
}
</script>

<style scoped>
.notification-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  font-size: 13px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

.notification-bar.warning {
  background: #fff7e8;
  color: #ff7d00;
  border-bottom: 1px solid #ffd591;
}

.notif-icon {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #ff7d00;
  color: #fff;
  font-weight: 700;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.notif-text {
  flex: 1;
}

.notif-close {
  background: none;
  border: none;
  font-size: 18px;
  color: inherit;
  opacity: 0.7;
  cursor: pointer;
  padding: 0 4px;
  line-height: 1;
  transition: opacity .2s;
}

.notif-close:hover {
  opacity: 1;
}

.slide-enter-active,
.slide-leave-active {
  transition: transform .3s ease, opacity .3s ease;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateY(-100%);
  opacity: 0;
}
</style>
