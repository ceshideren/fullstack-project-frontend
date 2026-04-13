<template>
  <div class="metrics">
    <div class="metric-item">
      <span class="label">总销售额</span>
      <span class="value">¥ 1,234,567</span>
    </div>
    <div class="metric-item">
      <span class="label">订单数量</span>
      <span class="value">2,345</span>
    </div>
    <div class="metric-item">
      <span class="label">客户数量</span>
      <span class="value">567</span>
    </div>
  </div>
</template>

<script setup lang="ts">
// 关键指标卡片内容组件
</script>

<style scoped lang="scss">
.metrics {
  display: flex;
  flex-direction: column;
  gap: 15px;
  flex: 1;

  .metric-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }

    .label {
      color: #666;
      font-size: 14px;
    }

    .value {
      color: #409eff;
      font-size: 18px;
      font-weight: bold;
    }
  }
}
</style>
