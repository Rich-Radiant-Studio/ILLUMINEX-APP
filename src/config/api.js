// API 配置文件
// 根据当前域名自动判断 API 地址，支持不同环境自动适配

/**
 * 获取当前运行环境的域名和协议
 */
function getCurrentDomain() {
    // 在浏览器环境中
    if (typeof window !== 'undefined' && window.location) {
        return {
            protocol: window.location.protocol, // http: 或 https:
            hostname: window.location.hostname, // 域名或 IP
            port: window.location.port,         // 端口号
            origin: window.location.origin      // 完整的源地址
        };
    }
    
    // 在构建时或 SSR 环境中，使用默认值
    return {
        protocol: 'http:',
        hostname: 'localhost',
        port: '3000',
        origin: 'http://localhost:3000'
    };
}

/**
 * 根据当前域名自动判断 API 地址
 */
function getApiBaseUrl() {
    const domain = getCurrentDomain();
    const hostname = domain.hostname.toLowerCase();
    
    // 本地开发环境
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return 'http://8.148.246.3/illu';
    }
    
    // 局域网 IP（192.168.x.x 或 10.0.x.x）
    if (hostname.startsWith('192.168.') || hostname.startsWith('10.0.')) {
        return 'http://8.148.246.3/illu';
    }
    
    // 生产环境 - 使用相同的域名和协议
    // 假设 API 部署在同一域名下的 /illu 路径
    return `${domain.protocol}//${hostname}${domain.port ? ':' + domain.port : ''}/illu`;
}

/**
 * 获取图片资源基础 URL
 */
function getImageBaseUrl() {
    const domain = getCurrentDomain();
    const hostname = domain.hostname.toLowerCase();
    
    // 本地开发环境或局域网
    if (hostname === 'localhost' || hostname === '127.0.0.1' || 
        hostname.startsWith('192.168.') || hostname.startsWith('10.0.')) {
        return 'http://8.148.246.3';
    }
    
    // 生产环境 - 使用当前域名
    return `${domain.protocol}//${hostname}${domain.port ? ':' + domain.port : ''}`;
}

// 获取配置
const baseUrl = getApiBaseUrl();
const imageBaseUrl = getImageBaseUrl();
const timeout = import.meta.env.VITE_API_TIMEOUT || 30000;

// 打印当前配置（仅在开发环境）
if (import.meta.env.DEV) {
    console.log('[API Config] Current configuration:');
    console.log('  - Base URL:', baseUrl);
    console.log('  - Image Base URL:', imageBaseUrl);
    console.log('  - Current Domain:', getCurrentDomain().origin);
    console.log('  - Timeout:', timeout, 'ms');
}

// 导出配置
export default {
    baseUrl,
    imageBaseUrl,
    timeout,
    // 导出工具函数，方便其他地方使用
    getCurrentDomain,
    getApiBaseUrl,
    getImageBaseUrl
}