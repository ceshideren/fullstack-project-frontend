<template>
  <div class="cockpit-card" :style="cardStyle">
    <div class="card-header" v-if="title">
      <h3>{{ title }}</h3>
      <div class="card-actions" v-if="$slots.actions">
        <slot name="actions"></slot>
      </div>
    </div>
    <div class="card-body">
      <slot></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

// 定义 Props
interface Props {
  title?: string
  width?: string
  height?: string
  flex?: number | string
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  width: 'auto',
  height: 'auto',
  flex: 1
})

// 计算卡片样式
const cardStyle = computed(() => ({
  width: props.width,
  height: props.height,
  flex: typeof props.flex === 'number' ? props.flex : props.flex
}))
</script>

<style scoped lang="scss">
.cockpit-card {
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 0;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 1px solid #f0f0f0;
    flex-shrink: 0;

    h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #333;
    }

    .card-actions {
      display: flex;
      gap: 8px;
    }
  }

  .card-body {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
}
</style>
