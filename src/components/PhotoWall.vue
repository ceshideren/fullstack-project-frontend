<template>
  <div class="photo-wall">
    <div v-for="(photo, index) in photos" :key="index" class="photo-item">
      <img :src="photo.url" :alt="photo.name" />
      <p>{{ photo.name }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface Photo {
  url: string
  name: string
}

const photos = ref<Photo[]>([
  { url: 'https://via.placeholder.com/150?text=Product+1', name: '产品1' },
  { url: 'https://via.placeholder.com/150?text=Product+2', name: '产品2' },
  { url: 'https://via.placeholder.com/150?text=Product+3', name: '产品3' },
  { url: 'https://via.placeholder.com/150?text=Product+4', name: '产品4' },
  { url: 'https://via.placeholder.com/150?text=Product+5', name: '产品5' },
  { url: 'https://via.placeholder.com/150?text=Product+6', name: '产品6' },
  { url: 'https://via.placeholder.com/150?text=Product+7', name: '产品7' },
  { url: 'https://via.placeholder.com/150?text=Product+8', name: '产品8' }
])
</script>

<style scoped lang="scss">
.photo-wall {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  overflow-y: auto;
  flex: 1;

  .photo-item {
    width: calc(25% - 9px);
    text-align: center;
    cursor: pointer;

    img {
      width: 100%;
      height: 80px;
      object-fit: cover;
      border-radius: 4px;
      border: 2px solid #f0f0f0;
    }

    p {
      margin: 4px 0 0 0;
      font-size: 12px;
      color: #666;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
}
</style>
