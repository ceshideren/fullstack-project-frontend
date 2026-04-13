<template>
  <div class="dashboard">
    <el-row :gutter="16">
      <el-col :xs="24" :sm="12" :md="6" v-for="stat in stats" :key="stat.title">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-info">
              <div class="stat-title">{{ stat.title }}</div>
              <div class="stat-value">{{ stat.value }}</div>
              <div class="stat-trend" :class="stat.trend > 0 ? 'up' : 'down'">
                <el-icon><Top v-if="stat.trend > 0" /><Bottom v-else /></el-icon>
                <span>{{ Math.abs(stat.trend) }}%</span>
              </div>
            </div>
            <div class="stat-icon" :style="{ background: stat.color }">
              <el-icon :size="32"><component :is="stat.icon" /></el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" style="margin-top: 16px;">
      <el-col :xs="24" :md="12">
        <el-card shadow="hover">
          <template #header>
            <span>访问趋势</span>
          </template>
          <div ref="visitChartRef" style="height: 300px;"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :md="12">
        <el-card shadow="hover">
          <template #header>
            <span>用户分布</span>
          </template>
          <div ref="userChartRef" style="height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" style="margin-top: 16px;">
      <template #header>
        <span>最近动态</span>
      </template>
      <el-timeline>
        <el-timeline-item
          v-for="(item, index) in activities"
          :key="index"
          :type="item.type"
          :timestamp="item.time"
        >
          <h4>{{ item.title }}</h4>
          <p>{{ item.content }}</p>
        </el-timeline-item>
      </el-timeline>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { User, ShoppingCart, TrendCharts, Wallet, Top, Bottom } from '@element-plus/icons-vue'

const stats = ref([
  {
    title: '总用户数',
    value: '8,846',
    trend: 12.5,
    color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    icon: User
  },
  {
    title: '总订单数',
    value: '3,256',
    trend: 8.3,
    color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    icon: ShoppingCart
  },
  {
    title: '月增长率',
    value: '23.5%',
    trend: 5.2,
    color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    icon: TrendCharts
  },
  {
    title: '总收入',
    value: '¥128,560',
    trend: -2.1,
    color: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    icon: Wallet
  }
])

const activities = ref([
  {
    type: 'success',
    title: '新用户注册',
    content: '用户 张三 完成注册',
    time: '2 分钟前'
  },
  {
    type: 'info',
    title: '系统更新',
    content: '系统版本更新至 v2.1.0',
    time: '1 小时前'
  },
  {
    type: 'warning',
    title: '权限变更',
    content: '管理员修改了角色权限配置',
    time: '3 小时前'
  },
  {
    type: 'error',
    title: '登录失败',
    content: '检测到异常登录尝试',
    time: '5 小时前'
  }
])

const visitChartRef = ref(null)
const userChartRef = ref(null)

onMounted(() => {
  nextTick(() => {
    initVisitChart()
    initUserChart()
  })
})

const initVisitChart = () => {
  const chart = echarts.init(visitChartRef.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      axisTick: {
        alignWithLabel: true
      }
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '访问量',
        type: 'bar',
        barWidth: '60%',
        data: [320, 432, 301, 534, 490, 630, 710],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        }
      }
    ]
  }
  chart.setOption(option)
  
  window.addEventListener('resize', () => {
    chart.resize()
  })
}

const initUserChart = () => {
  const chart = echarts.init(userChartRef.value)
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
        name: '用户分布',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 1048, name: '北京' },
          { value: 735, name: '上海' },
          { value: 580, name: '广州' },
          { value: 484, name: '深圳' },
          { value: 300, name: '其他' }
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
  chart.setOption(option)
  
  window.addEventListener('resize', () => {
    chart.resize()
  })
}
</script>

<style scoped>
.dashboard {
  padding: 0;
}

.stat-card {
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
}

.stat-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-info {
  flex: 1;
}

.stat-title {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.stat-trend {
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.stat-trend.up {
  color: #18a058;
}

.stat-trend.down {
  color: #d03050;
}

.stat-icon {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}
</style>
