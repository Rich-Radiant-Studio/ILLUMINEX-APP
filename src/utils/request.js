// Network request utility class
import { BASE_URL, REQUEST_CONFIG } from '@/config/api.js'

class Request {
    constructor() {
        this.baseURL = BASE_URL
        this.timeout = REQUEST_CONFIG.timeout
        this.header = REQUEST_CONFIG.header
    }

    // Request interceptor
    interceptors(options) {
        // Add token
        const token = uni.getStorageSync('token')
        if (token) {
            options.header = {
                ...options.header,
                'Authorization': `Bearer ${token}`
            }
        }

        // Add base URL
        if (!options.url.startsWith('http')) {
            options.url = this.baseURL + options.url
        }

        return options
    }

    // Response interceptor
    handleResponse(response) {
        const { statusCode, data } = response

        // HTTP status code handling
        if (statusCode === 200) {
            // Business status code handling
            if (data.code === 200 || data.success === true || data.code === 0) {
                return Promise.resolve(data)
            } else {
                // Business error
                const errorMsg = data.message || data.msg || 'Request failed';
                this.showError(errorMsg)
                return Promise.reject(data)
            }
        } else if (statusCode === 401) {
            // Unauthorized, clear token and redirect to login
            uni.removeStorageSync('token')
            uni.showToast({
                title: 'Please login first',
                icon: 'none'
            })
            return Promise.reject(response)
        } else {
            // Other HTTP errors
            this.showError(`Network error ${statusCode}`)
            return Promise.reject(response)
        }
    }

    // Error message
    showError(message) {
        uni.showToast({
            title: message,
            icon: 'none',
            duration: 2000
        })
    }

    // Common request method
    request(options) {
        // Show loading
        if (options.loading !== false) {
            uni.showLoading({
                title: 'Loading...'
            })
        }

        // Request interception
        options = this.interceptors(options)

        // Set default values
        options = {
            timeout: this.timeout,
            header: this.header,
            ...options
        }

        return new Promise((resolve, reject) => {
            uni.request({
                ...options,
                success: (response) => {
                    uni.hideLoading()
                    this.handleResponse(response)
                        .then(resolve)
                        .catch(reject)
                },
                fail: (error) => {
                    uni.hideLoading()
                    this.showError('Network connection failed')
                    reject(error)
                }
            })
        })
    }

    // GET request
    get(url, params = {}, options = {}) {
        return this.request({
            url,
            method: 'GET',
            data: params,
            ...options
        })
    }

    // POST request
    post(url, data = {}, options = {}) {
        return this.request({
            url,
            method: 'POST',
            data,
            ...options
        })
    }

    // PUT request
    put(url, data = {}, options = {}) {
        return this.request({
            url,
            method: 'PUT',
            data,
            ...options
        })
    }

    // DELETE request
    delete(url, data = {}, options = {}) {
        return this.request({
            url,
            method: 'DELETE',
            data,
            ...options
        })
    }

    // File upload
    upload(url, filePath, formData = {}, options = {}) {
        return new Promise((resolve, reject) => {
            uni.showLoading({
                title: 'Uploading...'
            })

            const token = uni.getStorageSync('token')
            const header = {
                ...this.header
            }
            if (token) {
                header['Authorization'] = `Bearer ${token}`
            }

            uni.uploadFile({
                url: this.baseURL + url,
                filePath,
                name: 'file',
                formData,
                header,
                success: (response) => {
                    uni.hideLoading()
                    try {
                        const data = JSON.parse(response.data)
                        if (data.code === 200 || data.success) {
                            resolve(data)
                        } else {
                            this.showError(data.message || 'Upload failed')
                            reject(data)
                        }
                    } catch (e) {
                        this.showError('Upload failed')
                        reject(e)
                    }
                },
                fail: (error) => {
                    uni.hideLoading()
                    this.showError('Upload failed')
                    reject(error)
                }
            })
        })
    }
}

// Create instance
const request = new Request()

export default request