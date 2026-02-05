# API 接口使用说明

## 快速开始

### 1. 修改后端地址
在 `src/config/api.js` 文件中修改 `BASE_URL` 为你的后端地址：

```javascript
const BASE_URL = 'https://your-backend-domain.com/api' // 修改这里
```

### 2. 在页面中使用接口

```javascript
// 导入需要的接口
import { productApi, homeApi } from '@/api/index.js'

export default {
  data() {
    return {
      productList: []
    }
  },
  
  async onLoad() {
    // 获取产品列表
    try {
      const res = await productApi.getList({ page: 1, size: 10 })
      this.productList = res.data
    } catch (error) {
      console.error('获取产品列表失败:', error)
    }
  }
}
```

## 接口分类

### 用户相关 (userApi)
- `login(data)` - 用户登录
- `register(data)` - 用户注册  
- `getProfile()` - 获取用户信息
- `updateProfile(data)` - 更新用户信息

### 产品相关 (productApi)
- `getList(params)` - 获取产品列表
- `getDetail(id)` - 获取产品详情
- `search(params)` - 搜索产品
- `getCategories()` - 获取产品分类

### 首页相关 (homeApi)
- `getBanner()` - 获取轮播图
- `getRecommend(params)` - 获取推荐产品
- `getNews(params)` - 获取新闻资讯

### 通用接口 (commonApi)
- `upload(filePath, formData)` - 文件上传
- `feedback(data)` - 意见反馈

## 使用示例

### 获取产品列表
```javascript
const res = await productApi.getList({
  page: 1,
  size: 10,
  category: 'electronics'
})
```

### 获取产品详情
```javascript
const res = await productApi.getDetail(123)
```

### 用户登录
```javascript
const res = await userApi.login({
  username: 'admin',
  password: '123456'
})
// 登录成功后 token 会自动保存
```

### 文件上传
```javascript
uni.chooseImage({
  count: 1,
  success: async (res) => {
    const filePath = res.tempFilePaths[0]
    const result = await commonApi.upload(filePath, {
      type: 'avatar'
    })
  }
})
```

## 配置说明

### 请求配置
在 `src/config/api.js` 中可以修改：
- `BASE_URL` - 后端接口地址
- `REQUEST_CONFIG.timeout` - 请求超时时间
- `REQUEST_CONFIG.header` - 默认请求头

### 接口地址
在 `API_ENDPOINTS` 中配置所有接口路径，方便统一管理。

### 响应数据格式
默认期望后端返回格式：
```json
{
  "code": 200,
  "message": "success",
  "data": {}
}
```

或者：
```json
{
  "success": true,
  "message": "success", 
  "data": {}
}
```

## 错误处理

- 自动处理 HTTP 状态码错误
- 自动处理业务状态码错误
- 401 状态码自动清除 token
- 自动显示错误提示

## Token 管理

- 登录成功后请手动保存 token：`uni.setStorageSync('token', token)`
- 请求时会自动添加 Authorization 头
- 401 错误时会自动清除 token