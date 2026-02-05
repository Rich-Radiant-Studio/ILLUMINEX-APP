// API Interface Management
import config from '@/config/api.js'

// Common request handler function
const request = (url, method = 'GET', data = null, showError = true) => {
    return new Promise((resolve, reject) => {
        const options = {
            url: `${config.baseUrl}${url}`,
            method,
            timeout: config.timeout,
            header: {
                'Content-Type': 'application/json'
            }
        }

        if (data) {
            if (method === 'GET') {
                options.data = data
            } else {
                options.data = data
            }
        }

        uni.request({
            ...options,
            success: (res) => {
                if (res.statusCode === 200) {
                    if (res.data.code === 200 || res.data.code === 0 || res.data.success === true || res.data.status === 'success') {
                        resolve(res.data)
                    } else {
                        if (showError) {
                            const errorMsg = res.data.message || res.data.msg || 'Request failed'
                            uni.showToast({ title: errorMsg, icon: 'none', duration: 2000 })
                        }
                        reject(res.data)
                    }
                } else {
                    if (showError) {
                        uni.showToast({ title: `Request failed ${res.statusCode}`, icon: 'none', duration: 2000 })
                    }
                    reject(res)
                }
            },
            fail: (err) => {
                if (showError) {
                    uni.showToast({ title: 'Network request failed', icon: 'none', duration: 2000 })
                }
                reject(err)
            }
        })
    })
}

// ==================== Partnership Inquiry API ====================

/**
 * Submit partnership inquiry
 */
export const submitPartnershipInquiry = (data) => {
    return request('/api/v1/public/ilx/partnership-inquiry', 'POST', data)
}

// ==================== Product Related APIs ====================

/**
 * Get product details
 */
export const getProductDetail = (productId) => {
    return request(`/api/v1/public/ilx/product/${productId}`)
}

/**
 * Get product list
 */
export const getProductList = (params = {}) => {
    return request('/api/v1/public/ilx/product', 'GET', params)
}

/**
 * Submit product inquiry
 */
export const submitProductInquiry = (data) => {
    return request('/api/v1/public/ilx/product-inquiry', 'POST', data)
}

/**
 * Get product attribute types
 */
export const getProductAttrTypes = () => {
    return request('/api/v1/public/ilx/product-attr-type')
}

/**
 * Get product category types
 */
export const getProductTypes = () => {
    return request('/api/v1/public/ilx/product-type')
}

// ==================== Homepage Related APIs ====================

/**
 * Get banner list data
 */
export const getBannerList = (type = 'banner_type') => {
    return request('/api/v1/public/ilx/banner', 'GET', { type }, false)
}

/**
 * Get global strategy data
 */
export const getStrategyList = () => {
    return request('/api/v1/public/ilx/strategy', 'GET', null, false)
}

/**
 * Get compliance standards data
 */
export const getComplianceList = () => {
    return request('/api/v1/public/ilx/compliance', 'GET', null, false)
}
