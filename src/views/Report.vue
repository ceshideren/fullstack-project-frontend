<template>
  <div class="report-page">
    <el-card class="header-card">
      <div class="page-header">
        <h2>报表中心</h2>
        <div class="actions">
          <el-button type="primary" :icon="Plus" @click="createReport">新建报表</el-button>
          <el-button :icon="Download" @click="exportReports">导出报表</el-button>
        </div>
      </div>
    </el-card>

    <!-- 筛选栏 -->
    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm">
        <el-form-item label="报表类型">
          <el-select v-model="filterForm.type" placeholder="请选择" clearable>
            <el-option label="销售报表" value="sales" />
            <el-option label="财务报表" value="finance" />
            <el-option label="库存报表" value="inventory" />
            <el-option label="客户报表" value="customer" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filterForm.status" placeholder="请选择" clearable>
            <el-option label="已完成" value="completed" />
            <el-option label="生成中" value="processing" />
            <el-option label="失败" value="failed" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="filterForm.keyword" placeholder="请输入关键词" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 报表列表 -->
    <el-card>
      <el-table :data="reportList" v-loading="loading">
        <el-table-column prop="name" label="报表名称" min-width="200" />
        <el-table-column prop="type" label="类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTypeColor(row.type)">{{ getTypeName(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="period" label="统计周期" width="150" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusColor(row.status)">{{ getStatusName(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="creator" label="创建人" width="120" />
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="viewReport(row)">查看</el-button>
            <el-button link type="primary" size="small" @click="downloadReport(row)">下载</el-button>
            <el-button link type="danger" size="small" @click="deleteReport(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Download } from '@element-plus/icons-vue'

// 筛选表单
const filterForm = ref({
  type: '',
  status: '',
  keyword: ''
})

// 报表列表
const reportList = ref([
  {
    id: 1,
    name: '2024年Q1销售报表',
    type: 'sales',
    period: '2024-01 ~ 2024-03',
    status: 'completed',
    creator: '张三',
    createTime: '2024-03-31 10:00:00'
  },
  {
    id: 2,
    name: '2024年2月财务报表',
    type: 'finance',
    period: '2024-02',
    status: 'completed',
    creator: '李四',
    createTime: '2024-02-28 15:30:00'
  },
  {
    id: 3,
    name: '库存周报（第12周）',
    type: 'inventory',
    period: '2024-03-18 ~ 2024-03-24',
    status: 'processing',
    creator: '王五',
    createTime: '2024-03-24 09:00:00'
  },
  {
    id: 4,
    name: '客户满意度调查报告',
    type: 'customer',
    period: '2024-03',
    status: 'completed',
    creator: '赵六',
    createTime: '2024-03-20 14:20:00'
  },
  {
    id: 5,
    name: '2024年1月销售报表',
    type: 'sales',
    period: '2024-01',
    status: 'completed',
    creator: '张三',
    createTime: '2024-01-31 16:00:00'
  }
])

const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(5)

// 获取类型名称
const getTypeName = (type: string) => {
  const map: Record<string, string> = {
    sales: '销售报表',
    finance: '财务报表',
    inventory: '库存报表',
    customer: '客户报表'
  }
  return map[type] || type
}

// 获取类型颜色
const getTypeColor = (type: string) => {
  const map: Record<string, string> = {
    sales: 'success',
    finance: 'warning',
    inventory: 'info',
    customer: 'primary'
  }
  return map[type] || ''
}

// 获取状态名称
const getStatusName = (status: string) => {
  const map: Record<string, string> = {
    completed: '已完成',
    processing: '生成中',
    failed: '失败'
  }
  return map[status] || status
}

// 获取状态颜色
const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    completed: 'success',
    processing: 'warning',
    failed: 'danger'
  }
  return map[status] || ''
}

// 查询
const handleSearch = () => {
  ElMessage.success('查询成功')
}

// 重置
const handleReset = () => {
  filterForm.value = {
    type: '',
    status: '',
    keyword: ''
  }
}

// 创建报表
const createReport = () => {
  ElMessage.info('创建报表功能开发中')
}

// 导出报表
const exportReports = () => {
  ElMessage.success('报表导出成功')
}

// 查看报表
const viewReport = (row: any) => {
  ElMessage.info(`查看报表：${row.name}`)
}

// 下载报表
const downloadReport = (row: any) => {
  ElMessage.success(`下载报表：${row.name}`)
}

// 删除报表
const deleteReport = (row: any) => {
  ElMessageBox.confirm(`确定要删除报表"${row.name}"吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('删除成功')
  }).catch(() => {
    ElMessage.info('已取消删除')
  })
}

// 分页
const handleSizeChange = (val: number) => {
  pageSize.value = val
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
}

onMounted(() => {
  // 初始化数据
})
</script>

<style scoped lang="scss">
.report-page {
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

  .filter-card {
    margin-bottom: 16px;
  }

  .pagination {
    margin-top: 16px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
