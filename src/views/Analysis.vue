<template>
  <div class="analysis-page">
    <el-card class="header-card">
      <div class="page-header">
        <h2>数据分析</h2>
        <div class="actions">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="handleDateChange"
          />
          <el-button type="primary" :icon="RefreshIcon" @click="refreshData">刷新</el-button>
        </div>
      </div>
    </el-card>

    <!-- 数据概览卡片 -->
    <div class="stats-row">
      <el-card class="stat-card" v-for="stat in stats" :key="stat.title">
        <div class="stat-content">
          <div class="stat-icon" :style="{ background: stat.color }">
            <component :is="stat.icon" class="icon" />
          </div>
          <div class="stat-info">
            <div class="stat-label">{{ stat.title }}</div>
            <div class="stat-value">{{ stat.value }}</div>
            <div class="stat-trend" :class="{ up: stat.trend > 0, down: stat.trend < 0 }">
              <span>{{ stat.trend > 0 ? '↑' : '↓' }}</span>
              {{ Math.abs(stat.trend) }}%
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 图表区域 -->
    <el-row :gutter="16">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>销售趋势分析</span>
          </template>
          <div ref="salesChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>用户增长分析</span>
          </template>
          <div ref="userChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" style="margin-top: 16px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>地区分布</span>
          </template>
          <div ref="regionChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>访问来源</span>
          </template>
          <div ref="sourceChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh as RefreshIcon, User, ShoppingCart, TrendCharts, Wallet } from '@element-plus/icons-vue'
import * as echarts from 'echarts'

// 日期范围
const dateRange = ref<[Date, Date] | null>(null)

// 统计数据
const stats = ref([
  { title: '总用户数', value: '12,456', trend: 12.5, color: '#409EFF', icon: User },
  { title: '总订单数', value: '8,234', trend: -3.2, color: '#67C23A', icon: ShoppingCart },
  { title: '总销售额', value: '¥2,456,789', trend: 18.7, color: '#E6A23C', icon: Wallet },
  { title: '转化率', value: '23.6%', trend: 5.3, color: '#F56C6C', icon: TrendCharts }
])

// 图表引用
const salesChartRef = ref<HTMLElement>()
const userChartRef = ref<HTMLElement>()
const regionChartRef = ref<HTMLElement>()
const sourceChartRef = ref<HTMLElement>()

let salesChart: echarts.ECharts | null = null
let userChart: echarts.ECharts | null = null
let regionChart: echarts.ECharts | null = null
let sourceChart: echarts.ECharts | null = null

// 初始化销售趋势图
const initSalesChart = () => {
  if (!salesChartRef.value) return
  salesChart = echarts.init(salesChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['销售额', '利润']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '销售额',
        type: 'line',
        smooth: true,
        data: [820, 932, 901, 934, 1290, 1330],
        itemStyle: { color: '#409EFF' },
        areaStyle: { color: 'rgba(64, 158, 255, 0.2)' }
      },
      {
        name: '利润',
        type: 'line',
        smooth: true,
        data: [320, 332, 401, 434, 590, 730],
        itemStyle: { color: '#67C23A' },
        areaStyle: { color: 'rgba(103, 194, 58, 0.2)' }
      }
    ]
  }
  salesChart.setOption(option)
}

// 初始化用户增长图
const initUserChart = () => {
  if (!userChartRef.value) return
  userChart = echarts.init(userChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        data: [320, 332, 301, 334, 390, 430, 520],
        type: 'bar',
        itemStyle: { color: '#409EFF' }
      }
    ]
  }
  userChart.setOption(option)
}

// 初始化地区分布图
const initRegionChart = () => {
  if (!regionChartRef.value) return
  regionChart = echarts.init(regionChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      bottom: '5%',
      left: 'center'
    },
    series: [
      {
        name: '地区分布',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        data: [
          { value: 1048, name: '华北' },
          { value: 735, name: '华东' },
          { value: 580, name: '华南' },
          { value: 484, name: '华中' },
          { value: 300, name: '西南' }
        ]
      }
    ]
  }
  regionChart.setOption(option)
}

// 初始化访问来源图
const initSourceChart = () => {
  if (!sourceChartRef.value) return
  sourceChart = echarts.init(sourceChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '访问来源',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 1048, name: '搜索引擎' },
          { value: 735, name: '直接访问' },
          { value: 580, name: '邮件营销' },
          { value: 484, name: '联盟广告' },
          { value: 300, name: '视频广告' }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  sourceChart.setOption(option)
}

// 刷新数据
const refreshData = () => {
  ElMessage.success('数据已刷新')
  initSalesChart()
  initUserChart()
  initRegionChart()
  initSourceChart()
}

// 日期变化
const handleDateChange = () => {
  ElMessage.info('日期范围已更新')
}

// 窗口大小调整
const handleResize = () => {
  salesChart?.resize()
  userChart?.resize()
  regionChart?.resize()
  sourceChart?.resize()
}

onMounted(() => {
  initSalesChart()
  initUserChart()
  initRegionChart()
  initSourceChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  salesChart?.dispose()
  userChart?.dispose()
  regionChart?.dispose()
  sourceChart?.dispose()
})
</script>

<style scoped lang="scss">
.analysis-page {
  .header-card {
    margin-bottom: 16px;
  }

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    h2 {
      margin: 0;
      font-size: 20px;
    }

    .actions {
      display: flex;
      gap: 12px;
    }
  }

  .stats-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 16px;

    .stat-card {
      .stat-content {
        display: flex;
        align-items: center;
        gap: 16px;

        .stat-icon {
          width: 60px;
          height: 60px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;

          .icon {
            font-size: 28px;
            color: white;
          }
        }

        .stat-info {
          flex: 1;

          .stat-label {
            font-size: 14px;
            color: #909399;
            margin-bottom: 4px;
          }

          .stat-value {
            font-size: 24px;
            font-weight: bold;
            color: #303133;
            margin-bottom: 4px;
          }

          .stat-trend {
            font-size: 12px;

            &.up {
              color: #67C23A;
            }

            &.down {
              color: #F56C6C;
            }
          }
        }
      }
    }
  }

  .chart-container {
    width: 100%;
    height: 300px;
  }
}
</style>
