<template>
  <div class="announcement">
    <p>{{ announcement }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const announcement = ref('欢迎使用驾驶舱系统！这是一个实时数据展示平台，为您提供关键业务指标的全面视图。系统每5分钟自动更新一次数据，确保您始终掌握最新的业务动态。')
</script>

<style scoped lang="scss">
.announcement {
  background: #f5f7fa;
  padding: 12px;
  border-radius: 4px;
  line-height: 1.6;
  color: #333;
  font-size: 13px;
  overflow-y: auto;
  flex: 1;

  p {
    margin: 0;
  }
}
</style>
