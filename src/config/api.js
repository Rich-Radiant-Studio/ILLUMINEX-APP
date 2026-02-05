// API 配置文件
// 使用环境变量配置 API 地址，支持不同环境使用不同配置

// 从环境变量读取 API 基础地址
// 在 Vite 中，环境变量必须以 VITE_ 开头才能在客户端代码中访问
// 根据 Swagger 文档确定: http://8.148.246.3/illu/swagger/ilx/index.html
const baseUrl = import.meta.env.VITE_API_BASE_URL

// 从环境变量读取图片资源域名
const imageBaseUrl = import.meta.env.VITE_IMAGE_BASE_URL

// 从环境变量读取超时时间
const timeout = import.meta.env.VITE_API_TIMEOUT || 30000

// 打印当前配置（仅在开发环境）
if (import.meta.env.DEV) {
    // 开发环境配置信息
    // baseUrl: ${baseUrl}
    // imageBaseUrl: ${imageBaseUrl}
    // Swagger: http://8.148.246.3/illu/swagger/ilx/index.html
}

// 导出配置
export default {
    baseUrl,
    imageBaseUrl,
    timeout
}