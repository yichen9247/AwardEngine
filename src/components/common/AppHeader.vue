<template>
  <header class="app-header">
    <div class="header-content">
      <div class="logo">
        <span class="logo-icon">🎯</span>
        专业抽奖管理系统
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
// AppHeader组件不再需要props
</script>

<style scoped>
.app-header {
  background: #2c3e50;
  color: white;
  padding: 1rem 0;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
}

.logo {
  font-size: 1.5rem;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-icon {
  font-size: 1.8rem;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .logo {
    font-size: 1.3rem;
  }

  .logo-icon {
    font-size: 1.5rem;
  }
}

@media (max-width: 480px) {
  .header-content {
    padding: 0 10px;
    justify-content: center;
  }

  .logo {
    font-size: 1.2rem;
  }

  .logo-icon {
    font-size: 1.4rem;
  }
}
</style>