<template>
    <view class="container">
        <!-- Top Navigation Bar -->
        <view class="nav">
            <view class="nav-back" @click="goToHome">
                <view class="back-arrow"></view>
            </view>
            <view class="search-container">
                <input 
                    class="search-input" 
                    type="text" 
                    placeholder="Search products..." 
                    v-model="searchKeyword"
                    @input="onSearchInput"
                    @confirm="onSearchConfirm"
                />
                <view class="search-icon" @click="onSearchConfirm">
                    <text class="search-text">🔍</text>
                </view>
            </view>
            <view class="nav-filter" @click="showCategoryDrawer = true">
                <text class="filter-icon">☰</text>
            </view>
        </view>
        
        <!-- Banner Carousel -->
        <swiper 
            v-if="bannerList.length > 0"
            class="product-banner-swiper" 
            :indicator-dots="true" 
            :autoplay="true" 
            :interval="5000" 
            :duration="500"
            :circular="true"
        >
            <swiper-item v-for="(banner, index) in bannerList" :key="banner.bannerId || index">
                <view class="banner-item">
                    <image 
                        class="banner-image" 
                        :src="banner.imgUrl" 
                        mode="aspectFill"
                        @error="handleBannerImageError(index, banner)"
                    ></image>
                    <view class="banner-overlay">
                        <text v-if="banner.bannerTitle" class="banner-title">{{ banner.bannerTitle }}</text>
                        <text v-if="banner.bannerDesc" class="banner-desc">{{ banner.bannerDesc }}</text>
                    </view>
                </view>
            </swiper-item>
        </swiper>
        
        <!-- Main Content Area -->
        <view class="main-content">
            <!-- Product Grid -->
            <view class="product-grid">
                <view v-for="product in filteredProducts" :key="product.id" class="product-card" @click="goToDetail(product.id)">
                    <view class="product-image-wrap">
                        <image 
                            :src="product.image" 
                            class="product-image"
                            mode="aspectFit"
                            lazy-load
                            @error="handleImageError($event, product)"
                        />
                    </view>
                    <view class="product-info">
                        <text class="product-name">{{ product.name }}</text>
                        <view class="product-action">
                            <text class="view-details-btn">View Details →</text>
                        </view>
                    </view>
                </view>
            </view>

            <!-- Empty State -->
            <view v-if="filteredProducts.length === 0" class="empty-state">
                <text class="empty-icon">📦</text>
                <text class="empty-text">No products found</text>
            </view>
        </view>

        <!-- Category Filter Drawer -->
        <view class="category-drawer" :class="{ 'drawer-open': showCategoryDrawer }">
            <view class="drawer-overlay" @click="showCategoryDrawer = false"></view>
            <view class="drawer-content">
                <view class="drawer-header">
                    <text class="drawer-title">Category Filter</text>
                    <text class="drawer-close" @click="showCategoryDrawer = false">✕</text>
                </view>
                
                <view class="drawer-body">
                    <!-- Left Category Tabs -->
                    <view class="category-tabs">
                        <view 
                            v-for="(tab, index) in categoryTabs" 
                            :key="index"
                            class="tab-item"
                            @click="onTabClick(index)"
                        >
                            <text class="tab-label">{{ tab.name }}</text>
                        </view>
                    </view>
                    
                    <!-- Right Category List -->
                    <view class="category-list">
                        <view 
                            v-for="(category, index) in filteredCategoriesByTab" 
                            :key="category.id"
                            class="category-item"
                            @click="selectCategory(index)"
                        >
                            <text class="category-label">{{ category.name }}</text>
                        </view>
                    </view>
                </view>
            </view>
        </view>

        <!-- Load More -->
        <view class="loadmore">
            <text class="loadmore-text" v-if="isLoading">Loading...</text>
            <text class="loadmore-text" v-else-if="allDataLoaded">All products loaded</text>
            <text class="loadmore-text" v-else-if="isLoadingAll">Loading in background, you can continue browsing</text>
            <text class="loadmore-text" v-else-if="!hasMore">No more products</text>
            <text class="loadmore-text" v-else>Pull up to load more</text>
        </view>
    </view>
</template>

<script>
import { getProductList, getProductTypes, getBannerList } from '@/api/index.js'
import { getCache, setCache, removeCache } from '@/utils/cache.js'
import config from '@/config/api.js'

export default {
    data() {
        return {
            // Banner data
            bannerList: [],
            
            searchKeyword: '',
            showCategoryDrawer: false,
            selectedCategoryIndex: -1,
            selectedTabIndex: 0,
            isLoading: false,
            hasMore: true,
            pageSize: 20,
            pageIndex: 1,
            totalCount: 0,
            allProducts: [],
            productListVersion: null,
            categoryTabs: [],
            productTypes: [],
            isLoadingAll: false, // Whether loading all data in background
            allDataLoaded: false // Whether all data has been loaded
        }
    },
    computed: {
        categories() {
            const categoryMap = {};
            this.allProducts.forEach(product => {
                const category = product.category || product.productType || 'OTHER';
                if (!categoryMap[category]) {
                    categoryMap[category] = {
                        name: category,
                        products: []
                    };
                }
                categoryMap[category].products.push(product);
            });
            return Object.values(categoryMap);
        },
        filteredCategoriesByTab() {
            // 根据选中的tab过滤分类
            if (this.productTypes.length === 0) {
                return [];
            }
            
            const currentTab = this.categoryTabs[this.selectedTabIndex];
            if (!currentTab) {
                return [];
            }
            
            // 如果选中的是"全部分类"，返回所有分类
            if (currentTab.type === 'all') {
                const allCategories = [];
                this.productTypes.forEach(typeGroup => {
                    if (typeGroup.list && Array.isArray(typeGroup.list)) {
                        typeGroup.list.forEach(category => {
                            // 统计该分类下的产品数量
                            const count = this.getProductCountByType(category.id);
                            
                            allCategories.push({
                                id: category.id,
                                name: category.typeName,
                                typeKey: category.typeKey,
                                parentType: category.parentType,
                                count: count
                            });
                        });
                    }
                });
                return allCategories;
            }
            
            // 找到对应的分类数据
            const tabData = this.productTypes.find(item => item.parentType === currentTab.type);
            if (!tabData || !tabData.list) {
                return [];
            }
            
            // 返回该tab下的分类列表
            return tabData.list.map((category) => {
                const count = this.getProductCountByType(category.id);
                
                return {
                    id: category.id,
                    name: category.typeName,
                    typeKey: category.typeKey,
                    parentType: category.parentType,
                    count: count
                };
            });
        },
        filteredProducts() {
            let result = [...this.allProducts];
            
            // 分类筛选（前端过滤）
            if (this.selectedCategoryIndex >= 0) {
                // 选中了具体的子分类
                const selectedCategory = this.filteredCategoriesByTab[this.selectedCategoryIndex];
                if (selectedCategory && selectedCategory.id) {
                    result = result.filter(p => p.productType === selectedCategory.id);
                }
            } else {
                // 没有选中具体子分类，但选中了一级分类（tab）
                const currentTab = this.categoryTabs[this.selectedTabIndex];
                if (currentTab && currentTab.type !== 'all') {
                    // 获取该一级分类下所有子分类的 ID
                    const tabData = this.productTypes.find(item => item.parentType === currentTab.type);
                    if (tabData && tabData.list && Array.isArray(tabData.list)) {
                        const subCategoryIds = tabData.list.map(cat => cat.id);
                        // 过滤出属于这些子分类的产品
                        result = result.filter(p => subCategoryIds.includes(p.productType));
                    }
                }
            }
            
            // 搜索过滤
            if (this.searchKeyword) {
                const keyword = this.searchKeyword.toLowerCase();
                result = result.filter(p => 
                    (p.name && p.name.toLowerCase().includes(keyword)) || 
                    (p.productName && p.productName.toLowerCase().includes(keyword)) ||
                    (p.description && p.description.toLowerCase().includes(keyword)) ||
                    (p.productDesc && p.productDesc.toLowerCase().includes(keyword)) ||
                    (p.category && p.category.toLowerCase().includes(keyword)) ||
                    (p.productKey && p.productKey.toLowerCase().includes(keyword))
                );
            }
            
            return result;
        }
    },
    async onLoad(options) {
        this.loadBanners(); // Load banners
        await this.loadProductTypes();
        await this.loadProductList();
        
        // 如果有productType参数，自动筛选对应的产品
        if (options && options.productType) {
            this.filterByProductType(parseInt(options.productType));
        }
    },
    onReachBottom() {
        // Pull up to load more
        if (!this.isLoading && this.hasMore) {
            this.loadMoreProducts();
        }
    },
    methods: {
        // Load banner data
        async loadBanners() {
            try {
                console.log('[Product List Banners] Loading banners...');
                const response = await getBannerList('product');
                console.log('[Product List Banners] API response:', response);
                
                if (response.data && Array.isArray(response.data)) {
                    this.bannerList = response.data.map(banner => {
                        let imgUrl = banner.imgUrl || '';
                        
                        // Process image URL
                        if (imgUrl) {
                            if (imgUrl.startsWith('http://') || imgUrl.startsWith('https://')) {
                                imgUrl = imgUrl;
                            } else if (imgUrl.startsWith('/')) {
                                imgUrl = config.imageBaseUrl + imgUrl;
                            } else {
                                imgUrl = config.imageBaseUrl + '/illu/' + imgUrl;
                            }
                        } else {
                            imgUrl = 'https://via.placeholder.com/750x300/f5f5f5/999999?text=No+Image';
                        }
                        
                        return {
                            ...banner,
                            imgUrl: imgUrl
                        };
                    });
                    
                    console.log('[Product List Banners] Loaded', this.bannerList.length, 'banners');
                } else {
                    console.warn('[Product List Banners] No data or invalid response format');
                }
            } catch (error) {
                console.error('[Product List Banners] Failed to load:', error);
            }
        },
        
        handleBannerImageError(index, banner) {
            console.error('[Product List Banner Image] Failed to load:', {
                index: index,
                bannerId: banner.bannerId,
                imgUrl: banner.imgUrl
            });
        },
        
        async loadProductTypes() {
            try {
                const response = await getProductTypes();
                
                if (response.data && Array.isArray(response.data)) {
                    this.productTypes = response.data;
                    
                    // 构建tabs数据，在最前面添加"全部分类"
                    this.categoryTabs = [
                        { name: 'All', type: 'all' },
                        ...response.data.map(item => ({
                            name: item.dictLabel,
                            type: item.parentType
                        }))
                    ];
                    
                    } else {
                    }
            } catch (error) {
                // Use default categories on failure
                this.categoryTabs = [
                    { name: 'All', type: 'all' },
                    { name: '产品', type: 'product' },
                    { name: '系统', type: 'system' }
                ];
            }
        },
        async loadProductList() {
            try {
                this.isLoading = true;
                
                const CACHE_KEY = 'product_list_all';
                const VERSION_KEY = 'product_list_version';
                
                // 1. 尝试从缓存获取完整数据
                let cachedData = getCache(CACHE_KEY);
                let needFetchData = false;
                
                // 2. 检查缓存是否过期（基于时间戳，无需请求版本接口）
                if (cachedData) {
                    // 缓存工具已经处理了过期检查，如果能获取到数据说明未过期
                    // 直接使用缓存数据即可
                }
                
                // 3. 如果有完整缓存数据，直接使用
                if (cachedData && !needFetchData) {
                    this.allProducts = cachedData.products || [];
                    this.totalCount = cachedData.totalCount || 0;
                    this.allDataLoaded = true;
                    this.hasMore = false;
                } else {
                    // 4. No cache, load first page data first (quick display)
                    await this.fetchFirstPageProducts();
                    
                    // 5. After first page loaded, silently load remaining data in background
                    this.loadRemainingProductsInBackground();
                }
                
            } catch (error) {
                uni.showToast({
                    title: 'Loading failed, please try again',
                    icon: 'none'
                });
            } finally {
                this.isLoading = false;
            }
        },
        
        async fetchFirstPageProducts() {
            try {
                const params = {
                    pageSize: this.pageSize,
                    pageIndex: 1
                };
                
                const response = await getProductList(params);
                
                if (response.data && response.data.list) {
                    const products = this.transformProducts(response.data.list);
                    this.allProducts = products;
                    this.totalCount = response.data.count || 0;
                    this.pageIndex = 1;
                    this.hasMore = this.allProducts.length < this.totalCount;
                    
                    }
            } catch (error) {
                throw error;
            }
        },
        
        async loadRemainingProductsInBackground() {
            // If total count is less than or equal to first page size, no need to load more
            if (this.totalCount <= this.pageSize) {
                this.allDataLoaded = true;
                this.cacheAllProducts();
                return;
            }
            
            this.isLoadingAll = true;
            
            try {
                // Calculate number of pages to load
                const totalPages = Math.ceil(this.totalCount / this.pageSize);
                
                // Batch load remaining pages
                for (let page = 2; page <= totalPages; page++) {
                    // Skip if user manually loaded this page
                    if (this.pageIndex >= page) {
                        continue;
                    }
                    
                    const params = {
                        pageSize: this.pageSize,
                        pageIndex: page
                    };
                    
                    const response = await getProductList(params);
                    
                    if (response.data && response.data.list) {
                        const newProducts = this.transformProducts(response.data.list);
                        
                        // Check for duplicate data (avoid conflicts with manual loading)
                        const existingIds = new Set(this.allProducts.map(p => p.id));
                        const uniqueProducts = newProducts.filter(p => !existingIds.has(p.id));
                        
                        if (uniqueProducts.length > 0) {
                            this.allProducts = [...this.allProducts, ...uniqueProducts];
                            }
                    }
                    
                    // 添加小延迟，避免过于频繁的请求
                    await new Promise(resolve => setTimeout(resolve, 200));
                }
                
                this.allDataLoaded = true;
                this.hasMore = false;
                
                // 缓存完整数据
                this.cacheAllProducts();
                
                } catch (error) {
                // Background loading failure doesn't affect user experience, can continue manual loading
            } finally {
                this.isLoadingAll = false;
            }
        },
        
        cacheAllProducts() {
            try {
                const cacheExpireTime = 24 * 60 * 60 * 1000; // 24小时
                setCache('product_list_all', {
                    products: this.allProducts,
                    totalCount: this.totalCount
                }, cacheExpireTime);
                
                // 缓存工具会自动管理过期时间，无需单独保存版本号
                
            } catch (error) {
                // Cache failure doesn't affect usage
            }
        },
        
        async loadMoreProducts() {
            // If all data loaded, no need to load more
            if (this.allDataLoaded) {
                return;
            }
            
            // 如果没有更多数据
            if (!this.hasMore) {
                return;
            }
            
            // If currently loading
            if (this.isLoading) {
                return;
            }
            
            try {
                this.isLoading = true;
                this.pageIndex++;
                
                const params = {
                    pageSize: this.pageSize,
                    pageIndex: this.pageIndex
                };
                
                const response = await getProductList(params);
                
                if (response.data && response.data.list) {
                    const newProducts = this.transformProducts(response.data.list);
                    
                    // 检查是否有重复数据
                    const existingIds = new Set(this.allProducts.map(p => p.id));
                    const uniqueProducts = newProducts.filter(p => !existingIds.has(p.id));
                    
                    if (uniqueProducts.length > 0) {
                        this.allProducts = [...this.allProducts, ...uniqueProducts];
                        }
                    
                    // 更新是否还有更多数据
                    this.hasMore = this.allProducts.length < this.totalCount;
                    
                    // If all data has been loaded
                    if (!this.hasMore) {
                        this.allDataLoaded = true;
                        this.cacheAllProducts();
                        }
                }
                
            } catch (error) {
                this.pageIndex--;
                uni.showToast({
                    title: 'Loading failed, please try again',
                    icon: 'none'
                });
            } finally {
                this.isLoading = false;
            }
        },
        
        transformProducts(productList) {
            return productList.map(product => {
                // 默认占位图
                let imageUrl = 'https://via.placeholder.com/400x400/f5f5f5/999999?text=No+Image';
                
                // 处理图片（可能是逗号分隔的字符串）
                if (product.productImgs && typeof product.productImgs === 'string' && product.productImgs.trim() !== '') {
                    const imgs = product.productImgs.split(',');
                    let firstImg = imgs[0]?.trim();
                    
                    if (firstImg) {
                        // 如果是完整的URL（http或https开头），直接使用
                        if (firstImg.startsWith('http://') || firstImg.startsWith('https://')) {
                            imageUrl = firstImg;
                        } 
                        // 如果是相对路径（/开头），直接拼接域名
                        else if (firstImg.startsWith('/')) {
                            imageUrl = config.imageBaseUrl + firstImg;
                        }
                        // 其他情况，尝试拼接完整路径
                        else {
                            imageUrl = config.imageBaseUrl + '/illu/' + firstImg;
                        }
                    }
                }
                
                // 提取分类
                let category = 'OTHER';
                if (product.productKey) {
                    const match = product.productKey.match(/^[A-Z]+/);
                    category = match ? match[0] : 'OTHER';
                }
                
                return {
                    id: product.id,
                    name: product.productName || '',
                    productName: product.productName || '',
                    category: category,
                    description: product.productDesc || '',
                    productDesc: product.productDesc || '',
                    fullDesc: product.productDesc || '',
                    features: product.remark || '',
                    image: imageUrl,
                    productKey: product.productKey || '',
                    productType: product.productType,
                    tagImgs: product.tagImgs || '',
                    extHtml1: product.extHtml1 || '',
                    extHtml2: product.extHtml2 || '',
                    extHtml3: product.extHtml3 || '',
                    productSpecs: product.productSpecs || [],
                    productDocs: product.productDocs || [],
                    productMounts: product.productMounts || []
                };
            });
        },
        
        goToHome() {
            uni.navigateTo({ url: '/pages/index/index' });
        },
        handleImageError(e, product) {
            // Replace with placeholder image when image loading fails
            const index = this.allProducts.findIndex(p => p.id === product.id);
            if (index !== -1) {
                this.allProducts[index].image = 'https://via.placeholder.com/400x400/f5f5f5/999999?text=No+Image';
            }
        },
        onSearchInput() {
            // 搜索时不需要特殊处理
        },
        onSearchConfirm() {
            // 确认搜索时不需要特殊处理
        },
        resetFilter() {
            this.selectedCategoryIndex = -1;
            this.selectedTabIndex = 0;
            this.searchKeyword = '';
            // Reload all products
            this.loadProductList();
        },
        onTabClick(index) {
            this.selectedTabIndex = index;
            // 切换tab时重置选中的分类
            this.selectedCategoryIndex = -1;
            
            // If clicked "All Categories" tab, reload all products
            const currentTab = this.categoryTabs[index];
            if (currentTab && currentTab.type === 'all') {
                this.loadProductList();
            }
        },
        selectCategory(index) {
            this.selectedCategoryIndex = index;
            
            // If not all data loaded yet and category selected, notify user
            if (!this.allDataLoaded && this.isLoadingAll) {
                }
            
            // 点击后直接关闭弹框，前端筛选会自动生效
            this.showCategoryDrawer = false;
        },
        getProductCountByType(typeId) {
            // 统计指定分类下的产品数量
            return this.allProducts.filter(p => p.productType === typeId).length;
        },
        filterByProductType(productTypeId) {
            // 根据产品类型ID筛选产品
            // 查找对应的分类
            let foundCategoryIndex = -1;
            let foundTabIndex = -1;
            
            // 遍历所有tabs和分类，找到匹配的分类
            this.categoryTabs.forEach((tab, tabIndex) => {
                if (tab.type === 'all') {
                    // 在"全部分类"中查找
                    this.productTypes.forEach(typeGroup => {
                        if (typeGroup.list && Array.isArray(typeGroup.list)) {
                            const categoryIndex = typeGroup.list.findIndex(cat => cat.id === productTypeId);
                            if (categoryIndex !== -1) {
                                foundTabIndex = tabIndex;
                                foundCategoryIndex = categoryIndex;
                            }
                        }
                    });
                } else {
                    // 在具体tab中查找
                    const tabData = this.productTypes.find(item => item.parentType === tab.type);
                    if (tabData && tabData.list) {
                        const categoryIndex = tabData.list.findIndex(cat => cat.id === productTypeId);
                        if (categoryIndex !== -1) {
                            foundTabIndex = tabIndex;
                            foundCategoryIndex = categoryIndex;
                        }
                    }
                }
            });
            
            if (foundTabIndex !== -1 && foundCategoryIndex !== -1) {
                this.selectedTabIndex = foundTabIndex;
                this.selectedCategoryIndex = foundCategoryIndex;
            } else {
                }
        },
        goToDetail(id) {
            uni.navigateTo({ url: '/pages/product-detail/product-detail?id=' + id });
        }
    }
}
</script>

<style>
@import './product-list.css';
</style>