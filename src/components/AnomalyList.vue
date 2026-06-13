<template>
  <div class="anomaly-list">
    <div class="toolbar">
      <div class="filters">
        <select v-model="filterStatus" class="filter-select">
          <option value="">全部状态</option>
          <option v-for="(label, key) in STATUS_LABELS" :key="key" :value="key">{{ label }}</option>
        </select>
        <select v-model="filterType" class="filter-select">
          <option value="">全部类型</option>
          <option v-for="t in ANOMALY_TYPES" :key="t" :value="t">{{ t }}</option>
        </select>
        <input
          v-model="keyword"
          class="filter-input"
          placeholder="搜索单号 / 申请人"
        />
      </div>
      <div class="stats">
        <span class="stat-item" :class="{ active: filterStatus === '' }" @click="filterStatus = ''">
          全部 <b>{{ records.length }}</b>
        </span>
        <span class="stat-item pending" :class="{ active: filterStatus === REVIEW_STATUS.PENDING }" @click="filterStatus = REVIEW_STATUS.PENDING">
          待复核 <b>{{ countByStatus(REVIEW_STATUS.PENDING) }}</b>
        </span>
        <span class="stat-item approved" :class="{ active: filterStatus === REVIEW_STATUS.APPROVED }" @click="filterStatus = REVIEW_STATUS.APPROVED">
          已通过 <b>{{ countByStatus(REVIEW_STATUS.APPROVED) }}</b>
        </span>
        <span class="stat-item rejected" :class="{ active: filterStatus === REVIEW_STATUS.REJECTED }" @click="filterStatus = REVIEW_STATUS.REJECTED">
          已驳回 <b>{{ countByStatus(REVIEW_STATUS.REJECTED) }}</b>
        </span>
      </div>
    </div>

    <table class="list-table">
      <thead>
        <tr>
          <th>单号</th>
          <th>申请人</th>
          <th>部门</th>
          <th>金额 (元)</th>
          <th>异常类型</th>
          <th>日期</th>
          <th>状态</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="item in filtered"
          :key="item.id"
          class="list-row"
          @click="$emit('select', item)"
        >
          <td class="mono">{{ item.expenseNo }}</td>
          <td>{{ item.applicant }}</td>
          <td>{{ item.department }}</td>
          <td class="amount">{{ Number(item.amount).toLocaleString() }}</td>
          <td>
            <span class="type-tag">{{ item.type }}</span>
          </td>
          <td>{{ item.date }}</td>
          <td>
            <span class="status-tag" :class="item.status">{{ STATUS_LABELS[item.status] }}</span>
          </td>
          <td>
            <button class="btn-review" @click.stop="$emit('select', item)">复核</button>
          </td>
        </tr>
        <tr v-if="filtered.length === 0">
          <td colspan="8" class="empty">暂无数据</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ANOMALY_TYPES, REVIEW_STATUS, STATUS_LABELS } from '../mock.js'

const props = defineProps({
  records: { type: Array, required: true },
})
defineEmits(['select'])

const filterStatus = ref('')
const filterType = ref('')
const keyword = ref('')

const filtered = computed(() => {
  return props.records.filter(r => {
    if (filterStatus.value && r.status !== filterStatus.value) return false
    if (filterType.value && r.type !== filterType.value) return false
    if (keyword.value) {
      const kw = keyword.value.toLowerCase()
      if (!r.expenseNo.toLowerCase().includes(kw) && !r.applicant.includes(kw)) return false
    }
    return true
  })
})

function countByStatus(status) {
  return props.records.filter(r => r.status === status).length
}
</script>

<style scoped>
.anomaly-list {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #e5e6eb;
  flex-wrap: wrap;
  gap: 12px;
}

.filters {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.filter-select,
.filter-input {
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 13px;
  background: #fff;
  outline: none;
  transition: border-color .2s;
}

.filter-select:focus,
.filter-input:focus {
  border-color: #165dff;
}

.filter-input {
  width: 180px;
}

.stats {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #86909c;
}

.stat-item {
  cursor: pointer;
  padding: 2px 0;
  border-bottom: 2px solid transparent;
  transition: all .2s;
}

.stat-item:hover,
.stat-item.active {
  color: #1d2129;
  font-weight: 500;
}

.stat-item.active.pending { border-color: #ff7d00; }
.stat-item.active.approved { border-color: #00b42a; }
.stat-item.active.rejected { border-color: #f53f3f; }

.stat-item b {
  margin-left: 2px;
}

.list-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.list-table th {
  padding: 12px 16px;
  text-align: left;
  background: #f7f8fa;
  color: #86909c;
  font-weight: 500;
  white-space: nowrap;
}

.list-table td {
  padding: 12px 16px;
  border-bottom: 1px solid #f2f3f5;
}

.list-row {
  cursor: pointer;
  transition: background .15s;
}

.list-row:hover {
  background: #f7f8fa;
}

.mono {
  font-family: "SF Mono", "Fira Code", monospace;
  color: #165dff;
}

.amount {
  font-weight: 500;
}

.type-tag {
  display: inline-block;
  padding: 2px 8px;
  background: #fff7e8;
  color: #ff7d00;
  border-radius: 4px;
  font-size: 12px;
}

.status-tag {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 500;
}

.status-tag.pending {
  background: #fff7e8;
  color: #ff7d00;
}

.status-tag.approved {
  background: #e8ffea;
  color: #00b42a;
}

.status-tag.rejected {
  background: #ffece8;
  color: #f53f3f;
}

.btn-review {
  padding: 4px 14px;
  border: 1px solid #165dff;
  border-radius: 4px;
  background: #fff;
  color: #165dff;
  font-size: 12px;
  cursor: pointer;
  transition: all .2s;
}

.btn-review:hover {
  background: #165dff;
  color: #fff;
}

.empty {
  text-align: center;
  padding: 40px 0;
  color: #c9cdd4;
}
</style>
