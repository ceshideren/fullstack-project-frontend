<template>
  <v-scale-screen width="1920" height="1080">
    <div class="cockpit-container">
      <!-- 顶部标题栏 -->
      <div class="cockpit-header">
        <h1>驾驶舱</h1>
        <div class="header-actions">
          <el-button type="primary" @click="handleRefresh">刷新数据</el-button>
          <el-button type="danger" @click="handleExit">退出驾驶舱</el-button>
        </div>
      </div>

      <!-- 主内容区域 -->
      <div class="cockpit-content">
        <!-- 第一行：销售趋势、产品分布、关键指标 -->
        <div class="row row-top">
          <CockpitCard title="销售趋势" :flex="1">
            <div ref="chartLineRef" class="chart-container"></div>
          </CockpitCard>

          <CockpitCard title="产品分布" :flex="1">
            <div ref="chartPieRef" class="chart-container"></div>
          </CockpitCard>

          <CockpitCard title="关键指标" :flex="1">
            <MetricsCard />
          </CockpitCard>
        </div>

        <!-- 第二行：产品展示、公告 -->
        <div class="row row-middle">
          <CockpitCard title="产品展示" :flex="2">
            <PhotoWall />
          </CockpitCard>

          <CockpitCard title="系统公告" :flex="1">
            <AnnouncementCard />
          </CockpitCard>
        </div>

        <!-- 第三行：用户活跃度、转化率分析 -->
        <div class="row row-bottom">
          <CockpitCard title="用户活跃度" :flex="1">
            <div ref="chartBar1Ref" class="chart-container"></div>
          </CockpitCard>

          <CockpitCard title="转化率分析" :flex="1">
            <div ref="chartBar2Ref" class="chart-container"></div>
          </CockpitCard>
        </div>
      </div>
    </div>
  </v-scale-screen>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import CockpitCard from '../components/CockpitCard.vue'
import MetricsCard from '../components/MetricsCard.vue'
import PhotoWall from '../components/PhotoWall.vue'
import AnnouncementCard from '../components/AnnouncementCard.vue'

const router = useRouter()

// 定义类型
interface TableRow {
  id: string
  customer: string
  amount: number
  status: string
  date: string
}

interface Photo {
  url: string
  name: string
}

// 图表引用
const chartLineRef = ref<HTMLElement>()
const chartPieRef = ref<HTMLElement>()
const chartBar1Ref = ref<HTMLElement>()
const chartBar2Ref = ref<HTMLElement>()

// 数据
const tableData = ref<TableRow[]>([
  { id: 'ORD001', customer: '张三', amount: 12500, status: '已完成', date: '2024-03-15' },
  { id: 'ORD002', customer: '李四', amount: 8900, status: '处理中', date: '2024-03-16' },
  { id: 'ORD003', customer: '王五', amount: 15600, status: '已完成', date: '2024-03-17' },
  { id: 'ORD004', customer: '赵六', amount: 9200, status: '待发货', date: '2024-03-18' },
  { id: 'ORD005', customer: '孙七', amount: 22300, status: '已完成', date: '2024-03-19' }
])

// 图表实例
let chartLine: echarts.ECharts | null = null
let chartPie: echarts.ECharts | null = null
let chartBar1: echarts.ECharts | null = null
let chartBar2: echarts.ECharts | null = null

// 初始化折线图
const initLineChart = () => {
  if (!chartLineRef.value) return

  chartLine = echarts.init(chartLineRef.value)
  const option = {
    title: {
      text: '',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['销售额', '订单数'],
      top: 20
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
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '销售额',
        data: [120, 132, 101, 134, 90, 230, 210, 220, 182, 191, 168, 200],
        type: 'line',
        smooth: true,
        itemStyle: {
          color: '#409EFF'
        },
        areaStyle: {
          color: 'rgba(64, 158, 255, 0.2)'
        }
      },
      {
        name: '订单数',
        data: [220, 182, 191, 234, 290, 330, 310, 320, 332, 301, 334, 360],
        type: 'line',
        smooth: true,
        itemStyle: {
          color: '#67C23A'
        },
        areaStyle: {
          color: 'rgba(103, 194, 58, 0.2)'
        }
      }
    ]
  }
  chartLine.setOption(option)
}

// 初始化饼图
const initPieChart = () => {
  if (!chartPieRef.value) return

  chartPie = echarts.init(chartPieRef.value)
  const option = {
    title: {
      text: '',
      left: 'center'
    },
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'center'
    },
    series: [
      {
        name: '产品销售',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 1048, name: '产品A' },
          { value: 735, name: '产品B' },
          { value: 580, name: '产品C' },
          { value: 484, name: '产品D' },
          { value: 300, name: '产品E' }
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
  chartPie.setOption(option)
}

// 初始化柱状图1
const initBarChart1 = () => {
  if (!chartBar1Ref.value) return

  chartBar1 = echarts.init(chartBar1Ref.value)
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
      top: '5%',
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
        data: [320, 332, 301, 334, 390, 330, 320],
        type: 'bar',
        itemStyle: {
          color: '#FF7875'
        }
      }
    ]
  }
  chartBar1.setOption(option)
}

// 初始化柱状图2
const initBarChart2 = () => {
  if (!chartBar2Ref.value) return

  chartBar2 = echarts.init(chartBar2Ref.value)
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
      top: '5%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['页面A', '页面B', '页面C', '页面D', '页面E']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        data: [65, 78, 82, 75, 88],
        type: 'bar',
        itemStyle: {
          color: '#13C2C2'
        }
      }
    ]
  }
  chartBar2.setOption(option)
}

// 刷新数据
const handleRefresh = () => {
  ElMessage.success('数据已刷新')
  // 重新初始化图表
  initLineChart()
  initPieChart()
  initBarChart1()
  initBarChart2()
}

// 退出驾驶舱
const handleExit = () => {
  router.push('/analysis')
}

// 获取状态标签类型
const getStatusType = (status: string): string => {
  const statusMap: Record<string, string> = {
    '已完成': 'success',
    '处理中': 'warning',
    '待发货': 'info'
  }
  return statusMap[status] || 'info'
}

// 查看订单
const handleViewOrder = (row: TableRow) => {
  ElMessage.info(`查看订单: ${row.id}`)
}

// 监听窗口大小变化，响应式调整图表
const handleResize = () => {
  chartLine?.resize()
  chartPie?.resize()
  chartBar1?.resize()
  chartBar2?.resize()
}

onMounted(() => {
  // 初始化所有图表
  initLineChart()
  initPieChart()
  initBarChart1()
  initBarChart2()

  // 监听窗口大小变化
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  // 清理事件监听
  window.removeEventListener('resize', handleResize)
  // 销毁图表
  chartLine?.dispose()
  chartPie?.dispose()
  chartBar1?.dispose()
  chartBar2?.dispose()
})
</script>

<style scoped lang="scss">
.cockpit-container {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  overflow: hidden;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;

  .cockpit-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    color: white;
    flex-shrink: 0;

    h1 {
      margin: 0;
      font-size: 32px;
      font-weight: bold;
    }

    .header-actions {
      display: flex;
      gap: 12px;
    }
  }

  .cockpit-content {
    display: flex;
    flex-direction: column;
    gap: 16px;
    flex: 1;
    overflow: hidden;
    min-height: 0;
    margin: 16px;
    .row {
      display: flex;
      gap: 16px;
      overflow: hidden;
      min-height: 0;

      &.row-top {
        flex: 0 0 280px;
      }

      &.row-middle {
        flex: 0 0 200px;
      }

      &.row-bottom {
        flex: 1;
        min-height: 0;
      }
    }
  }
}

// 图表容器样式
.chart-container {
  flex: 1;
  min-height: 0;
  width: 100%;
}
</style>
