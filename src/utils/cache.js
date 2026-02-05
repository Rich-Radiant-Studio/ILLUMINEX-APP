// 缓存管理工具
// 用于管理产品数据的本地缓存，支持版本控制和过期时间

/**
 * 缓存配置
 */
const CACHE_CONFIG = {
    PREFIX: 'product_cache_',
    VERSION_PREFIX: 'product_version_',
    DEFAULT_EXPIRE_TIME: 24 * 60 * 60 * 1000, // 24小时
    MAX_CACHE_COUNT: 50
}

/**
 * 生成缓存键
 */
function getCacheKey(key) {
    return CACHE_CONFIG.PREFIX + key
}

/**
 * 生成版本键
 */
function getVersionKey(key) {
    return CACHE_CONFIG.VERSION_PREFIX + key
}

/**
 * 设置缓存
 */
export function setCache(key, data, expireTime = CACHE_CONFIG.DEFAULT_EXPIRE_TIME, version = null) {
    try {
        const cacheKey = getCacheKey(key)
        const cacheData = {
            data: data,
            timestamp: Date.now(),
            expireTime: expireTime,
            version: version || Date.now().toString()
        }

        uni.setStorageSync(cacheKey, JSON.stringify(cacheData))

        if (version) {
            const versionKey = getVersionKey(key)
            uni.setStorageSync(versionKey, version)
        }

        cleanExpiredCache()
        return true
    } catch (error) {
        return false
    }
}

/**
 * 获取缓存
 */
export function getCache(key, currentVersion = null) {
    try {
        const cacheKey = getCacheKey(key)
        const cacheStr = uni.getStorageSync(cacheKey)

        if (!cacheStr) {
            return null
        }

        const cacheData = JSON.parse(cacheStr)
        const now = Date.now()

        if (now - cacheData.timestamp > cacheData.expireTime) {
            removeCache(key)
            return null
        }

        if (currentVersion && cacheData.version !== currentVersion) {
            removeCache(key)
            return null
        }

        return cacheData.data
    } catch (error) {
        return null
    }
}

/**
 * 移除缓存
 */
export function removeCache(key) {
    try {
        const cacheKey = getCacheKey(key)
        const versionKey = getVersionKey(key)
        uni.removeStorageSync(cacheKey)
        uni.removeStorageSync(versionKey)
        return true
    } catch (error) {
        return false
    }
}

/**
 * 清空所有产品缓存
 */
export function clearAllCache() {
    try {
        const storageInfo = uni.getStorageInfoSync()
        const keys = storageInfo.keys || []

        keys.forEach(key => {
            if (key.startsWith(CACHE_CONFIG.PREFIX) || key.startsWith(CACHE_CONFIG.VERSION_PREFIX)) {
                uni.removeStorageSync(key)
            }
        })

        return true
    } catch (error) {
        return false
    }
}

/**
 * 清理过期的缓存
 */
export function cleanExpiredCache() {
    try {
        const storageInfo = uni.getStorageInfoSync()
        const keys = storageInfo.keys || []
        const now = Date.now()
        let cleanedCount = 0

        keys.forEach(key => {
            if (key.startsWith(CACHE_CONFIG.PREFIX)) {
                try {
                    const cacheStr = uni.getStorageSync(key)
                    if (cacheStr) {
                        const cacheData = JSON.parse(cacheStr)
                        if (now - cacheData.timestamp > cacheData.expireTime) {
                            uni.removeStorageSync(key)
                            cleanedCount++
                        }
                    }
                } catch (e) {
                    uni.removeStorageSync(key)
                    cleanedCount++
                }
            }
        })

        limitCacheCount()
        return cleanedCount
    } catch (error) {
        return 0
    }
}

/**
 * 限制缓存数量
 */
function limitCacheCount() {
    try {
        const storageInfo = uni.getStorageInfoSync()
        const keys = storageInfo.keys || []
        const cacheKeys = keys.filter(key => key.startsWith(CACHE_CONFIG.PREFIX))

        if (cacheKeys.length <= CACHE_CONFIG.MAX_CACHE_COUNT) {
            return
        }

        const cacheItems = []
        cacheKeys.forEach(key => {
            try {
                const cacheStr = uni.getStorageSync(key)
                if (cacheStr) {
                    const cacheData = JSON.parse(cacheStr)
                    cacheItems.push({
                        key: key,
                        timestamp: cacheData.timestamp
                    })
                }
            } catch (e) {
                // 忽略解析错误
            }
        })

        cacheItems.sort((a, b) => a.timestamp - b.timestamp)

        const deleteCount = cacheItems.length - CACHE_CONFIG.MAX_CACHE_COUNT
        for (let i = 0; i < deleteCount; i++) {
            uni.removeStorageSync(cacheItems[i].key)
        }
    } catch (error) {
        // 忽略错误
    }
}

/**
 * 获取缓存统计信息
 */
export function getCacheStats() {
    try {
        const storageInfo = uni.getStorageInfoSync()
        const keys = storageInfo.keys || []
        const cacheKeys = keys.filter(key => key.startsWith(CACHE_CONFIG.PREFIX))

        let totalSize = 0
        let validCount = 0
        let expiredCount = 0
        const now = Date.now()

        cacheKeys.forEach(key => {
            try {
                const cacheStr = uni.getStorageSync(key)
                if (cacheStr) {
                    totalSize += cacheStr.length
                    const cacheData = JSON.parse(cacheStr)

                    if (now - cacheData.timestamp > cacheData.expireTime) {
                        expiredCount++
                    } else {
                        validCount++
                    }
                }
            } catch (e) {
                // 忽略解析错误
            }
        })

        return {
            totalCount: cacheKeys.length,
            validCount: validCount,
            expiredCount: expiredCount,
            totalSize: totalSize,
            maxCount: CACHE_CONFIG.MAX_CACHE_COUNT
        }
    } catch (error) {
        return null
    }
}
