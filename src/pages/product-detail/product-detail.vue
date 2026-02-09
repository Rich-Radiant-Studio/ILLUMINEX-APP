<template>
	<view class="container">
		<!-- Loading State -->
		<view v-if="loading" class="loading-container">
			<view class="loading-spinner"></view>
			<text class="loading-text">Loading...</text>
		</view>
		
		<!-- Error State -->
		<view v-else-if="error" class="error-container">
			<text class="error-icon">⚠️</text>
			<text class="error-text">{{ error }}</text>
			<button class="btn btn-primary" @click="refreshData">Reload</button>
		</view>
		
		<!-- Normal Content - Add pull-to-refresh -->
		<scroll-view 
			v-else
			scroll-y 
			class="scroll-container"
			refresher-enabled 
			:refresher-triggered="refreshing"
			@refresherrefresh="onPullDownRefresh"
			@refresherrestore="onRefreshRestore"
		>
			<!-- Mobile Top Navigation -->
			<view class="header">
			<view class="nav-back" @click="goBack">
                <view class="back-arrow"></view>
            </view>
			<text class="header-title">Product Details</text>
		</view>

		<!-- Product Image Carousel -->
		<swiper class="product-swiper" :current="currentImageIndex" @change="onImageChange" :indicator-dots="productImages.length > 1">
			<swiper-item v-for="(img, index) in productImages" :key="index">
				<image 
					:src="img.full" 
					class="product-main-image" 
					mode="aspectFit" 
					@click="previewProductImage(index)"
					@error="handleMainImageError(index)"
				/>
			</swiper-item>
		</swiper>

		<!-- Thumbnails -->
		<view class="thumbnail-list">
			<view v-for="(img, index) in productImages" :key="index" 
				:class="['thumbnail', currentImageIndex === index ? 'active' : '']"
				@click="currentImageIndex = index">
				<image 
					:src="img.thumb" 
					class="thumbnail-img" 
					mode="aspectFill"
					@error="handleThumbImageError(index)"
				/>
			</view>
		</view>

		<!-- Product Information -->
		<view class="product-info">
			<!-- Product Tags - Display tags from backend (above product name) -->
			<view v-if="certBadges && certBadges.length > 0" class="product-tags">
				<view v-for="tag in certBadges" :key="tag" class="product-badge">{{ tag }}</view>
			</view>
			<text class="product-title">{{ productInfo.title || 'LED Explosion-proof High Bay Light GHRL Series' }}</text>
			<text class="product-desc">{{ productInfo.description || 'High-performance LED high bay light designed for hazardous locations with multiple explosion-proof certifications.' }}</text>

			<!-- Certification Icons - Display images from tagImgs field -->
			<view v-if="certificationImages && certificationImages.length > 0" class="cert-badges">
				<view v-for="(image, index) in certificationImages" :key="index" class="cert-badge cert-badge-image">
					<image :src="image" :alt="`Certification ${index + 1}`" class="cert-image" mode="aspectFit" />
				</view>
			</view>

			<!-- Action Buttons -->
			<view class="action-buttons">
				<button class="btn btn-primary" @click="scrollToDatasheet">Download Product Manual</button>
				<button class="btn btn-outline" @click="scrollToPartBuilder">Generate Part Number</button>
			</view>
		</view>

		<!-- Technical Data -->
		<view class="data-section" id="datasheet-section">
			<text class="data-title">DATASHEET</text>
			
			<!-- Product Introduction Section - Above Technical Data -->
			<view class="product-introduction-section">
				<text class="introduction-title">Product Introduction</text>
				<view class="introduction-content">
					<rich-text v-if="extHtml1" :nodes="extHtml1" class="html-content"></rich-text>
					<view v-else class="empty-content">
						<text class="empty-text">No data available</text>
					</view>
				</view>
			</view>
			
			<!-- Tab Switch - Only show if at least one tab has data -->
			<view v-if="technicalSpecs.length > 0 || mountingOptions.length > 0 || downloadDocs.length > 0">
				<view class="tabs">
					<text v-if="technicalSpecs.length > 0" :key="'technical'" 
						:class="['tab', activeTab === 'technical' ? 'active' : '']"
						@click="activeTab = 'technical'">Technical Data</text>
					<text v-if="mountingOptions.length > 0" :key="'mounting'" 
						:class="['tab', activeTab === 'mounting' ? 'active' : '']"
						@click="activeTab = 'mounting'">Mounting Options</text>
					<text v-if="downloadDocs.length > 0" :key="'downloads'" 
						:class="['tab', activeTab === 'downloads' ? 'active' : '']"
						@click="activeTab = 'downloads'">Downloads</text>
				</view>

				<!-- Technical Data Content -->
				<view v-if="technicalSpecs.length > 0 && activeTab === 'technical'" class="tab-content">
					<view v-for="spec in technicalSpecs" :key="spec.label" class="spec-row">
						<text class="spec-label">{{ spec.label }}</text>
						<text class="spec-value">{{ spec.value }}</text>
					</view>
				</view>

				<!-- Mounting Options Content -->
				<view v-if="mountingOptions.length > 0 && activeTab === 'mounting'" class="tab-content">
					<view class="mounting-grid">
						<view v-for="mount in mountingOptions" :key="mount.name" class="mounting-card">
							<view class="mounting-image-container" @click="previewImage(mount.image)">
								<image 
									:src="mount.image" 
									class="mounting-image" 
									mode="aspectFit"
									@error="handleMountImageError(mount)"
								/>
							</view>
							<text class="mounting-name">{{ mount.name }}</text>
						</view>
					</view>
				</view>

				<!-- Downloads Content -->
				<view v-if="downloadDocs.length > 0 && activeTab === 'downloads'" class="tab-content">
					<view v-for="doc in downloadDocs" :key="doc.name" class="doc-item" @click="downloadDoc(doc)">
						<view class="doc-info">
							<text class="doc-name">{{ doc.name }}</text>
							<text class="doc-size">{{ doc.size }}</text>
						</view>
					</view>
				</view>
			</view>
		</view>

		<!-- Part Number Builder -->
		<view class="builder-section" id="part-number-builder">
			<text class="builder-title">PART NUMBER BUILDER</text>
			
			<!-- Current Part Number Display -->
			<view class="part-number-display">
				<text class="pn-label">Current Part Number:</text>
				<text class="pn-string">{{ fullPartNumber }}</text>
				<view class="pn-actions">
					<button class="btn btn-small" @click="copyPartNumber">Copy</button>
					<button class="btn btn-primary btn-small" @click="showQuotePopup = true">Get Quote</button>
			   </view>
			</view>

			<!-- Specification Options - New Grid Layout -->
			<view class="spec-options" v-if="specOptions && specOptions.length > 0">
				<!-- MODEL: 横向排列 (第一个属性) -->
				<view v-for="(spec, index) in specOptions" :key="spec.key">
					<view v-if="spec && spec.options && spec.options.length > 0 && index === 0" class="spec-group spec-group-horizontal">
						<text class="spec-group-title">{{ spec.label }}</text>
						<view class="spec-buttons-horizontal">
							<text v-for="opt in spec.options" :key="opt.value"
								:class="['spec-btn-horizontal', partNumber[spec.key] === opt.value ? 'active' : '']"
								@click="selectOption(spec.key, opt.value)">{{ opt.label }}</text>
						</view>
					</view>
				</view>

				<!-- 其他属性: 网格布局 -->
				<view class="spec-grid">
					<view v-for="(spec, index) in specOptions" :key="'grid-' + spec.key" class="spec-grid-item">
						<view v-if="spec && spec.options && spec.options.length > 0 && index !== 0">
							<text class="spec-group-title">{{ spec.label }}</text>
							<view class="spec-buttons-vertical">
								<text v-for="opt in spec.options" :key="opt.value"
									:class="['spec-btn-vertical', partNumber[spec.key] === opt.value ? 'active' : '']"
									@click="selectOption(spec.key, opt.value)">{{ opt.label }}</text>
							</view>
						</view>
					</view>
				</view>

				<!-- Accessory Options -->
				<view class="spec-group" v-if="accessoryOptions && accessoryOptions.length > 0">
					<text class="spec-group-title">ACCESSORIES</text>
					<view class="spec-buttons-horizontal">
						<text v-for="acc in accessoryOptions" :key="acc.value"
							:class="['spec-btn-horizontal', selectedAccessories.includes(acc.value) ? 'active' : '']"
							@click="toggleAccessory(acc.value)">{{ acc.label }}</text>
					</view>
				</view>
			</view>
			
			<!-- No Specification Data Prompt -->
			<view v-else class="empty-content">
				<text class="empty-text">No specification options data available</text>
			</view>
		</view>

		<!-- Related Products -->
		<view v-if="relatedProducts && relatedProducts.length > 0" class="related-section">
			<view class="related-header">
				<text class="related-title">Related Products</text>
				<view v-if="relatedProducts.length > 3" class="view-more-btn" @click="goToRelatedProductList">
					<text class="view-more-text">View More</text>
					<text class="view-more-arrow">›</text>
				</view>
			</view>
			<scroll-view scroll-x class="related-scroll">
				<view class="related-list">
					<view v-for="product in relatedProducts" :key="product.id" class="related-card" @click="goToProduct(product.id)">
						<image 
							:src="product.image" 
							class="related-image" 
							mode="aspectFill"
							@error="handleRelatedImageError(product)"
						/>
						<view class="related-info">
							<text class="related-category">{{ product.category }}</text>
							<text class="related-name">{{ product.name }}</text>
							<text class="related-power">{{ product.power }}</text>
						</view>
					</view>
				</view>
			</scroll-view>
		</view>

			<!-- Footer -->
			<view class="footer">
				<text class="footer-logo">ILLUMINEX.</text>
				<text class="footer-copyright">© 2025 ILLUMINEX. All rights reserved.</text>
			</view>
		</scroll-view> <!-- scroll-view end -->

		<!-- Quote Popup -->
		<view v-if="showQuotePopup" class="popup-mask" @click="showQuotePopup = false" @touchmove.stop.prevent>
			<view class="popup-content" @click.stop @touchmove.stop>
				<text class="popup-title">Request a Quote</text>
				<view class="popup-form">
					<view class="form-group">
						<text class="form-label">Part Number:</text>
						<text class="form-value">{{ fullPartNumber }}</text>
					</view>
					<view class="form-group">
						<text class="form-label">Company: *</text>
						<input 
							class="form-input" 
							type="text"
							v-model="quoteForm.company" 
							placeholder="Your company name"
							:focus="false"
							confirm-type="next"
							@blur="validateCompany"
						/>
						<text v-if="quoteFormErrors.company" class="error-message">{{ quoteFormErrors.company }}</text>
					</view>
					<view class="form-group">
						<text class="form-label">Country: *</text>
						<input 
							class="form-input" 
							type="text"
							v-model="quoteForm.country" 
							placeholder="Your country"
							:focus="false"
							confirm-type="next"
							@blur="validateCountry"
						/>
						<text v-if="quoteFormErrors.country" class="error-message">{{ quoteFormErrors.country }}</text>
					</view>
					<view class="form-group">
						<text class="form-label">Email: *</text>
						<input 
							class="form-input" 
							type="text"
							v-model="quoteForm.email" 
							placeholder="Your email"
							:focus="false"
							confirm-type="next"
							@blur="validateEmail"
						/>
						<text v-if="quoteFormErrors.email" class="error-message">{{ quoteFormErrors.email }}</text>
					</view>
					<view class="form-group">
						<text class="form-label">Tel: *</text>
						<input 
							class="form-input" 
							type="text"
							v-model="quoteForm.tel" 
							placeholder="Your phone number"
							:focus="false"
							confirm-type="done"
							@blur="validateTel"
						/>
						<text v-if="quoteFormErrors.tel" class="error-message">{{ quoteFormErrors.tel }}</text>
					</view>
					<view class="form-group">
						<text class="form-label">Message:</text>
						<textarea 
							class="form-textarea" 
							v-model="quoteForm.message" 
							placeholder="Your message"
							:auto-height="true"
							:maxlength="-1"
						/>
					</view>
				</view>
				<view class="popup-actions">
					<button class="btn btn-gray" @click="showQuotePopup = false">Close</button>
					<button class="btn btn-primary" @click="submitQuote">Send</button>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
// Product detail page - Using cache optimization and real API
import { getProductAttrTypes, submitProductInquiry, getProductDetail, getProductList } from '@/api/index.js'
import { getCache, setCache, removeCache } from '@/utils/cache.js'
import config from '@/config/api.js'

export default {
	data() {
		return {
			productId: null,
			loading: true,
			error: null,
			refreshing: false, // Pull-to-refresh state
			
			// Product basic information
			productInfo: {
				title: '',
				model: '',
				description: '',
				badge: '',
				images: []
			},
			
			// Carousel related
			currentImageIndex: 0,
			
			// Certification badges
			certBadges: [],
			
			// Certification images (from tagImgs field)
			certificationImages: [],
			
			// Tab related
			activeTab: 'technical',
			
			// Technical data
			technicalSpecs: [],
			mountingOptions: [],
			downloadDocs: [],
			
			// Part number builder
			partNumber: {},
			selectedAccessories: [],
			specOptions: [],
			accessoryOptions: [],
			
			// Related products
			relatedProducts: [],
			currentProductType: null, // Current product type
			
			// Certification & Compliance
			activeComplianceTab: 'certification',
			complianceTabs: [
				{ key: 'certification', label: 'Certification & Compliance' },
				{ key: 'features', label: 'Additional Features' },
				{ key: 'materials', label: 'Standard Materials' }
			],
			extHtml1: '', // Certification & Compliance HTML content
			extHtml2: '', // Additional Features HTML content
			extHtml3: '', // Standard Materials HTML content
			certificationData: [],
			featuresData: [],
			materialsData: [],
			
			// Popup related
			showQuotePopup: false,
			quoteForm: { 
				company: '', 
				email: '', 
				message: '',
				country: '',
				tel: ''
			},
			quoteFormErrors: {
				company: '',
				country: '',
				email: '',
				tel: ''
			}
		}
	},
	
	onLoad(options) {
		if (options.id) {
			this.productId = options.id;
			this.loadProductData();
		} else {
			this.error = '产品ID不存在';
			this.loading = false;
		}
	},
	
	computed: {
		productImages() {
			return this.productInfo.images || [];
		},
		fullPartNumber() {
			// 收集所有有值的规格部分
			const parts = [];
			
			// 添加固定前缀
			parts.push('GHRL');
			
			// 动态添加所有已选择的规格选项
			if (this.partNumber && Object.keys(this.partNumber).length > 0) {
				// 按照 specOptions 的顺序添加规格值
				this.specOptions.forEach(spec => {
					if (this.partNumber[spec.key]) {
						parts.push(this.partNumber[spec.key]);
					}
				});
			}
			
			// 添加配件（如果有）
			if (this.selectedAccessories && this.selectedAccessories.length > 0) {
				parts.push(...this.selectedAccessories);
			}
			
			// 用单个连接线连接所有部分
			return parts.join('-');
		}
	},
	
	methods: {
		// 下拉刷新处理
		async onPullDownRefresh() {
			this.refreshing = true;
			try {
				// 清除缓存
				const CACHE_KEY = 'product_attr_types';
				removeCache(CACHE_KEY);
				
				// 重新加载数据
				await this.loadProductData();
				
				uni.showToast({
					title: 'Refresh successful',
					icon: 'success',
					duration: 1500
				});
			} catch (error) {
				uni.showToast({
					title: 'Refresh failed',
					icon: 'none',
					duration: 1500
				});
			} finally {
				// 延迟关闭刷新状态，确保用户能看到刷新动画
				setTimeout(() => {
					this.refreshing = false;
				}, 500);
			}
		},
		
		// 刷新恢复处理
		onRefreshRestore() {
			this.refreshing = false;
		},
		
		// 加载产品数据（使用缓存优化）
		async loadProductData() {
			try {
				this.loading = true;
				this.error = null;
				
				// 缓存键
				const CACHE_KEY = 'product_attr_types';
				const VERSION_KEY = 'product_attr_types_version';
				
				// 1. 先尝试从缓存获取数据
				let cachedData = getCache(CACHE_KEY);
				let needFetchData = false;
				
				// 2. 检查缓存是否存在（缓存工具已处理过期检查）
				if (cachedData) {
					// 缓存工具已经处理了过期检查，如果能获取到数据说明未过期
					// 直接使用缓存数据即可
				} else {
					needFetchData = true;
				}
				
				// 3. 如果需要获取数据，调用接口
				let productSpecs;
				let globalAttrTypes = null; // 保存全局属性类型数据
				
				if (needFetchData || !cachedData) {
					try {
						const attrTypesResponse = await getProductAttrTypes();
						globalAttrTypes = attrTypesResponse.data; // 保存全局数据
						
						// 检查后端是否返回版本号
						const serverVersion = attrTypesResponse.version || attrTypesResponse.data?.version || Date.now().toString();
						const cachedVersion = uni.getStorageSync(VERSION_KEY);
						
						// 如果有缓存数据，检查版本号是否一致
						if (cachedData && cachedVersion && cachedVersion === serverVersion) {
							// 版本一致，使用缓存数据
							productSpecs = cachedData;
						} else {
							// 版本不一致或无缓存，使用新数据
							productSpecs = this.transformAttrTypesToSpecs(globalAttrTypes);
							
							// 保存到缓存（缩短为 2 小时过期）
							const cacheExpireTime = 2 * 60 * 60 * 1000; // 2小时
							setCache(CACHE_KEY, productSpecs, cacheExpireTime);
							
							// 保存版本号
							uni.setStorageSync(VERSION_KEY, serverVersion);
						}
						
					} catch (error) {
						// 如果接口失败，使用假数据
						productSpecs = this.getFallbackSpecs();
					}
				} else {
					// 使用缓存数据
					productSpecs = cachedData;
				}
				
				// 使用真实API获取产品详情
				let productDetail;
				try {
					const detailResponse = await getProductDetail(this.productId);
					productDetail = detailResponse;
					
					// 如果产品详情中包含属性数据，根据attrId过滤全局属性
					if (productDetail.data && productDetail.data.productAttrs && Array.isArray(productDetail.data.productAttrs) && productDetail.data.productAttrs.length > 0) {
						console.log('[Product] Product has specific attributes, filtering...');
						
						// 如果还没有加载全局属性类型，现在加载
						if (!globalAttrTypes) {
							try {
								const attrTypesResponse = await getProductAttrTypes();
								globalAttrTypes = attrTypesResponse.data;
							} catch (error) {
								console.error('[Product] Failed to load global attr types:', error);
							}
						}
						
						if (globalAttrTypes) {
							// 根据产品的attrId过滤全局属性
							productSpecs = this.filterAttrsByProductAttrs(globalAttrTypes, productDetail.data.productAttrs);
						}
					} else {
						console.log('[Product] No product-specific attributes, using all global attr types');
					}
				} catch (error) {
					// 如果接口失败，使用假数据
					productDetail = this.getFallbackProductDetail();
				}
				
				// 处理产品基础信息
				this.processProductInfo(productDetail.data);
				
				// 处理规格选项
				this.processSpecOptions(productSpecs);
				
				// 处理文档数据（从产品详情中获取）
				this.processDocuments(productDetail.data);
				
				// 加载相关产品（相同产品类型的其他产品）
				await this.loadRelatedProducts(productDetail.data.productType, productDetail.data.id);
				
			} catch (error) {
				this.error = error.message || '加载失败，请重试';
				uni.showToast({
					title: this.error,
					icon: 'none'
				});
			} finally {
				this.loading = false;
			}
		},
		
		// 获取备用产品详情数据（当接口失败时使用）
		getFallbackProductDetail() {
			// 不使用假数据，返回最小结构以避免错误
			return {
				data: {
					productName: "",
					productKey: "",
					productDesc: "",
					productImgs: "",
					tagImgs: "",
					tags: "",
					remark: "",
					productSpecs: [],
					productMounts: [],
					productDocs: [],
					extHtml1: "",
					extHtml2: "",
					extHtml3: ""
				}
			};
		},
		
		// 加载相关产品（随机推荐）
		async loadRelatedProducts(productType, currentProductId) {
			try {
				// 请求所有产品（不限制产品类型）
				const response = await getProductList({
					pageSize: 20, // 获取20个产品用于随机选择
					pageIndex: 1
				});
				
				if (response.data && response.data.list && response.data.list.length > 0) {
					// 转换产品数据
					let allProducts = this.transformProductsForRelated(response.data.list);
					
					// 排除当前产品
					allProducts = allProducts.filter(p => p.id !== currentProductId);
					
					// 随机打乱数组
					for (let i = allProducts.length - 1; i > 0; i--) {
						const j = Math.floor(Math.random() * (i + 1));
						[allProducts[i], allProducts[j]] = [allProducts[j], allProducts[i]];
					}
					
					// 随机选择4个产品
					this.relatedProducts = allProducts.slice(0, 4).map(p => ({
						id: p.id,
						name: p.productName || p.name,
						category: p.category || 'Product',
						power: this.extractPower(p),
						image: p.image || 'https://via.placeholder.com/300x300/f5f5f5/999999?text=No+Image'
					}));
					
					console.log('[Related Products] Randomly selected', this.relatedProducts.length, 'products');
				} else {
					this.relatedProducts = [];
				}
				
			} catch (error) {
				console.error('[Related Products] Failed to load:', error);
				this.relatedProducts = [];
			}
		},
		
		// 提取产品功率信息
		extractPower(product) {
			// 尝试从产品规格中提取功率
			if (product.productSpecs && product.productSpecs.length > 0) {
				const spec = product.productSpecs[0];
				if (spec.ratedPower) {
					return spec.ratedPower;
				}
			}
			
			// 尝试从产品描述中提取
			if (product.productDesc) {
				const powerMatch = product.productDesc.match(/(\d+[-~]\d+W|\d+W)/i);
				if (powerMatch) {
					return powerMatch[0];
				}
			}
			
			return '';
		},
		
		// 转换产品数据用于相关产品显示
		transformProductsForRelated(productList) {
			return productList.map(product => {
				let imageUrl = 'https://via.placeholder.com/300x300/f5f5f5/999999?text=No+Image';
				
				if (product.productImgs && typeof product.productImgs === 'string' && product.productImgs.trim() !== '') {
					const imgs = product.productImgs.split(',');
					let firstImg = imgs[0]?.trim();
					
					if (firstImg) {
						if (firstImg.startsWith('http://') || firstImg.startsWith('https://')) {
							imageUrl = firstImg;
						} else if (firstImg.startsWith('/')) {
							imageUrl = config.imageBaseUrl + firstImg;
						} else {
							imageUrl = config.imageBaseUrl + '/illu/' + firstImg;
						}
					}
				}
				
				return {
					id: product.id,
					productName: product.productName || '',
					name: product.productName || '',
					category: product.productKey || '',
					productType: product.productType,
					productDesc: product.productDesc || '',
					productSpecs: product.productSpecs || [],
					image: imageUrl
				};
			});
		},
		
		// 获取备用相关产品数据（已废弃，保留以防需要）
		getFallbackRelatedProducts() {
			return [];
		},
		
		// 获取备用规格数据（当接口失败时使用）
		getFallbackSpecs() {
			// 不使用假数据，如果后端没有返回就不显示
			return {
				specOptions: [],
				accessoryOptions: [],
				defaultPartNumber: {}
			};
		},
		
		// 根据产品的productAttrs过滤全局属性类型
		filterAttrsByProductAttrs(globalAttrTypes, productAttrs) {
			if (!globalAttrTypes || !Array.isArray(globalAttrTypes) || !productAttrs || !Array.isArray(productAttrs)) {
				return {
					specOptions: [],
					accessoryOptions: [],
					defaultPartNumber: {}
				};
			}
			
			// 提取产品已勾选的属性ID列表
			const selectedAttrIds = productAttrs.map(attr => attr.attrId);
			console.log('[Filter] Selected attr IDs:', selectedAttrIds);
			
			// 过滤全局属性类型，只保留产品已勾选的选项
			const filteredAttrTypes = globalAttrTypes.map(attrType => {
				// 过滤该属性类型下的选项，只保留已勾选的
				const filteredData = attrType.data.filter(item => selectedAttrIds.includes(item.id));
				
				return {
					...attrType,
					data: filteredData
				};
			}).filter(attrType => attrType.data.length > 0); // 只保留有选项的属性类型
			
			console.log('[Filter] Filtered attr types:', filteredAttrTypes);
			
			// 使用过滤后的数据转换为页面格式
			return this.transformAttrTypesToSpecs(filteredAttrTypes);
		},
		
		// 将产品特定的属性数据转换为页面需要的格式
		transformProductAttrsToSpecs(productAttrs) {
			if (!productAttrs || !Array.isArray(productAttrs) || productAttrs.length === 0) {
				return {
					specOptions: [],
					accessoryOptions: [],
					defaultPartNumber: {}
				};
			}
			
			// 按属性类型分组
			const groupedAttrs = {};
			productAttrs.forEach(attr => {
				if (!attr.type) return;
				
				if (!groupedAttrs[attr.type]) {
					groupedAttrs[attr.type] = {
						name: attr.type,
						value: attr.type,
						options: []
					};
				}
				
				groupedAttrs[attr.type].options.push({
					value: attr.value,
					label: attr.name
				});
			});
			
			// 转换为specOptions格式
			const specOptions = Object.values(groupedAttrs).map(group => ({
				key: group.value,
				label: group.name.toUpperCase(),
				options: group.options
			})).filter(spec => spec.options.length > 0);
			
			// 生成默认选中的值
			const defaultPartNumber = {};
			specOptions.forEach(spec => {
				if (spec.options && spec.options.length > 0) {
					defaultPartNumber[spec.key] = spec.options[0].value;
				}
			});
			
			// 处理配件选项（如果有）
			const accessoryOptions = [];
			
			return {
				specOptions,
				accessoryOptions,
				defaultPartNumber
			};
		},
		
		// 将接口返回的数据转换为页面需要的格式
		transformAttrTypesToSpecs(attrTypes) {
			if (!attrTypes || !Array.isArray(attrTypes)) {
				return {
					specOptions: [],
					accessoryOptions: [],
					defaultPartNumber: {}
				};
			}
			
			// 转换规格选项
			const specOptions = attrTypes
				.filter(attrType => {
					return attrType && 
					       attrType.value && 
					       attrType.name && 
					       attrType.data && 
					       Array.isArray(attrType.data) && 
					       attrType.data.length > 0;
				})
				.map(attrType => {
					// 直接使用所有选项（因为已经被 filterAttrsByProductAttrs 过滤过了）
					const validOptions = attrType.data
						.filter(item => {
							return item && item.value && item.name;
						})
						.map(item => ({
							value: item.value,
							label: item.name
						}));
					
					return {
						key: attrType.value,
						label: attrType.name.toUpperCase(),
						options: validOptions
					};
				})
				.filter(spec => spec.options.length > 0);
			
			// 生成默认选中的值
			const defaultPartNumber = {};
			specOptions.forEach(spec => {
				if (spec.options && spec.options.length > 0) {
					defaultPartNumber[spec.key] = spec.options[0].value;
				}
			});
			
			// 处理配件选项
			let accessoryOptions = [];
			
			// 尝试从attrTypes中查找配件数据
			const accessoryType = attrTypes.find(item => {
				const isAccessory = item && (
					item.value === 'accessories' || 
					item.value === 'accessory' ||
					item.type === 'accessory' ||
					item.name === 'ACCESSORIES' ||
					item.name === 'Accessories' ||
					(item.name && item.name.toLowerCase().includes('accessories')) ||
					(item.value && item.value.toLowerCase().includes('accessories'))
				);
				
				if (isAccessory) {
					}
				
				return isAccessory;
			});
			
			if (accessoryType && accessoryType.data && accessoryType.data.length > 0) {
				// 如果找到配件数据，使用真实数据
				accessoryOptions = accessoryType.data
					.filter(item => item && item.value && item.name)
					.map(item => ({
						value: item.value,
						label: item.name
					}));
				} else {
				accessoryOptions = [];
			}
			return {
				specOptions,
				accessoryOptions,
				defaultPartNumber
			};
		},
		
		// 处理产品基础信息
		processProductInfo(data) {
			// 处理图片
			let images = [];
			if (data.productImgs && typeof data.productImgs === 'string' && data.productImgs.trim() !== '') {
				const imgs = data.productImgs.split(',');
				images = imgs.map(img => {
					const imgUrl = img.trim();
					let fullUrl = 'https://via.placeholder.com/600x600/f5f5f5/999999?text=No+Image';
					
					if (imgUrl) {
						if (imgUrl.startsWith('http://') || imgUrl.startsWith('https://')) {
							fullUrl = imgUrl;
						} else if (imgUrl.startsWith('/')) {
							fullUrl = config.imageBaseUrl + imgUrl;
						} else {
							fullUrl = config.imageBaseUrl + '/illu/' + imgUrl;
						}
					}
					
					return {
						full: fullUrl,
						thumb: fullUrl
					};
				});
			}
			
			// 如果没有图片，使用默认占位图
			if (images.length === 0) {
				images = [{
					full: 'https://via.placeholder.com/600x600/f5f5f5/999999?text=No+Image',
					thumb: 'https://via.placeholder.com/600x600/f5f5f5/999999?text=No+Image'
				}];
			}
			
			this.productInfo = {
				title: data.productName || '',
				model: '型号: ' + (data.productKey || ''),
				description: data.productDesc || '',
				badge: data.remark || '产品',
				images: images
			};
			
			// 处理技术规格 - 动态根据后端返回的数据显示
			if (data.productSpecs && data.productSpecs.length > 0) {
				const spec = data.productSpecs[0];
				
				// 定义字段映射关系（后端字段 -> 显示标签）
				const fieldMapping = {
					model: 'Product Series',
					desc: 'Rated Power',
					ratedPower: 'Rated Power',
					letterType: 'Input Voltage',
					inputValtage: 'Input Frequency',
					lampHead: 'Driver Efficiency',
					lumen: 'Lumen Output',
					rechargingTime: 'Luminous Efficacy',
					emergencyRunTime: 'Beam Angle',
					battery: 'CCT',
					ambientTemperature: 'CRI',
					ble: 'Ambient Operating Temperature',
					bleTransmit: 'Lens Material',
					radioFrequency: 'Mounting Options',
					bleVersion: 'Cable Entries',
					rfiEmiFccPart: 'Net Weight'
				};
				
				// 动态生成技术规格列表，只显示有值的字段
				this.technicalSpecs = [];
				
				// 遍历后端返回的所有字段
				Object.keys(spec).forEach(key => {
					// 跳过 id 等非显示字段
					if (key === 'id' || key === 'productId' || key === 'createTime' || key === 'updateTime') {
						return;
					}
					
					const value = spec[key];
					
					// 只添加有值的字段
					if (value && value !== '' && value !== null && value !== undefined) {
						// 使用映射的标签，如果没有映射则使用字段名
						const label = fieldMapping[key] || key.replace(/([A-Z])/g, ' $1').trim();
						
						this.technicalSpecs.push({
							label: label,
							value: value
						});
					}
				});
				
				console.log('[Technical Specs] Loaded', this.technicalSpecs.length, 'specifications');
			} else {
				this.technicalSpecs = [];
			}
			
			// 处理安装方式
			if (data.productMounts && data.productMounts.length > 0) {
				this.mountingOptions = data.productMounts.map(mount => {
					let imgUrl = 'https://via.placeholder.com/300x300/f5f5f5/999999?text=No+Image';
					
					if (mount.imgUrl) {
						if (mount.imgUrl.startsWith('http://') || mount.imgUrl.startsWith('https://')) {
							imgUrl = mount.imgUrl;
						} else if (mount.imgUrl.startsWith('/')) {
							imgUrl = config.imageBaseUrl + mount.imgUrl;
						} else {
							imgUrl = config.imageBaseUrl + '/illu/' + mount.imgUrl;
						}
					}
					
					return {
						name: mount.title || '安装方式',
						image: imgUrl,
						desc: mount.remark || ''
					};
				});
			} else {
				// 如果没有安装方式数据，设置为空数组
				this.mountingOptions = [];
			}
			
			// 自动选择第一个有数据的标签页
			if (this.technicalSpecs.length > 0) {
				this.activeTab = 'technical';
			} else if (this.mountingOptions.length > 0) {
				this.activeTab = 'mounting';
			} else if (this.downloadDocs.length > 0) {
				this.activeTab = 'downloads';
			}
			
			// 处理扩展HTML内容（认证与合规、附加功能、标准材料）
			this.extHtml1 = data.extHtml1 || '';
			this.extHtml2 = data.extHtml2 || '';
			this.extHtml3 = data.extHtml3 || '';
			
			// 处理标签（从tags字段获取）- 用于产品名称上方的标签
			if (data.tags && typeof data.tags === 'string' && data.tags.trim() !== '') {
				this.certBadges = data.tags.split(',').map(tag => tag.trim()).filter(tag => tag);
				console.log('[Product Detail] Product tags from tags:', this.certBadges);
			} else {
				// 如果没有tags数据，设置为空数组（隐藏该区域）
				this.certBadges = [];
				console.log('[Product Detail] No tags provided');
			}
			
			// 处理认证图标图片（从tagImgs字段获取）
			if (data.tagImgs && typeof data.tagImgs === 'string' && data.tagImgs.trim() !== '') {
				const imgUrls = data.tagImgs.split(',').map(url => url.trim()).filter(url => url);
				this.certificationImages = imgUrls.map(imgUrl => {
					if (imgUrl.startsWith('http://') || imgUrl.startsWith('https://')) {
						return imgUrl;
					} else if (imgUrl.startsWith('/')) {
						return config.imageBaseUrl + imgUrl;
					} else {
						return config.imageBaseUrl + '/illu/' + imgUrl;
					}
				});
				console.log('[Product Detail] Certification images from tagImgs:', this.certificationImages);
			} else {
				// 如果没有tagImgs数据，设置为空数组（隐藏该区域）
				this.certificationImages = [];
				console.log('[Product Detail] No tagImgs provided, certification section hidden');
			}
		},
		
		// 处理规格选项
		processSpecOptions(data) {
			this.specOptions = data.specOptions || [];
			this.accessoryOptions = data.accessoryOptions || [];
			
			// 强制确保：如果 accessoryOptions 为空数组，确保不显示
			if (!this.accessoryOptions || this.accessoryOptions.length === 0) {
				this.accessoryOptions = [];
			}
			
			// 初始化默认选项 - Vue 3 中直接赋值即可
			if (data.defaultPartNumber && Object.keys(data.defaultPartNumber).length > 0) {
				// Vue 3 中直接赋值即可触发响应式更新
				Object.keys(data.defaultPartNumber).forEach(key => {
					this.partNumber[key] = data.defaultPartNumber[key];
				});
			}
		},
		
		// 处理文档数据
		processDocuments(data) {
			if (data.productDocs && data.productDocs.length > 0) {
				this.downloadDocs = data.productDocs.map(doc => {
					let docUrl = doc.docUrl || '';
					
					if (docUrl && !docUrl.startsWith('http://') && !docUrl.startsWith('https://')) {
						if (docUrl.startsWith('/')) {
							docUrl = config.imageBaseUrl + docUrl;
						} else {
							docUrl = config.imageBaseUrl + '/illu/' + docUrl;
						}
					}
					
					// 根据文档类型设置图标和背景色
					let iconText = 'DOC';
					let bgClass = 'bg-gray';
					
					if (doc.docType) {
						const type = doc.docType.toUpperCase();
						iconText = type;
						
						if (type === 'PDF') bgClass = 'bg-red';
						else if (type === 'ZIP' || type === 'RAR') bgClass = 'bg-blue';
						else if (type === 'STEP' || type === 'STL') bgClass = 'bg-green';
						else if (type === 'DOC' || type === 'DOCX') bgClass = 'bg-purple';
					}
					
					return {
						name: doc.docName || '文档',
						size: doc.docType + (doc.remark ? ' · ' + doc.remark : ''),
						iconText: iconText,
						bgClass: bgClass,
						url: docUrl
					};
				});
			} else {
				this.downloadDocs = [];
			}
		},
		
		// 重新加载数据
		async refreshData() {
			await this.loadProductData();
		},
		
		goBack(){
			uni.navigateBack({
      			delta: 1
    		});
		},
		
		// 主图加载错误处理
		handleMainImageError(index) {
			const placeholder = 'https://via.placeholder.com/600x600/f5f5f5/999999?text=No+Image';
			if (this.productInfo.images && this.productInfo.images[index]) {
				this.productInfo.images[index].full = placeholder;
				this.productInfo.images[index].thumb = placeholder;
			}
		},
		
		// 缩略图加载错误处理
		handleThumbImageError(index) {
			const placeholder = 'https://via.placeholder.com/100x100/f5f5f5/999999?text=No+Image';
			if (this.productInfo.images && this.productInfo.images[index]) {
				this.productInfo.images[index].thumb = placeholder;
			}
		},
		
		// 安装方式图片加载错误处理
		handleMountImageError(mount) {
			const placeholder = 'https://via.placeholder.com/300x300/f5f5f5/999999?text=No+Image';
			const index = this.mountingOptions.findIndex(m => m.name === mount.name);
			if (index !== -1) {
				this.mountingOptions[index].image = placeholder;
			}
		},
		
		// 相关产品图片加载错误处理
		handleRelatedImageError(product) {
			const placeholder = 'https://via.placeholder.com/300x300/f5f5f5/999999?text=No+Image';
			const index = this.relatedProducts.findIndex(p => p.name === product.name);
			if (index !== -1) {
				this.relatedProducts[index].image = placeholder;
			}
		},
		
		onImageChange(e) { 
			this.currentImageIndex = e.detail.current; 
		},
		
		selectOption(key, value) {
			// 如果点击的是已选中的选项，则取消选中
			if (this.partNumber[key] === value) {
				// Vue 3 中直接使用 delete 即可触发响应式更新
				delete this.partNumber[key];
			} else {
				// Vue 3 中直接赋值即可触发响应式更新
				this.partNumber[key] = value;
			}
		},
		
		toggleAccessory(value) {
			const index = this.selectedAccessories.indexOf(value);
			if (index > -1) {
				this.selectedAccessories.splice(index, 1);
			} else {
				this.selectedAccessories.push(value);
			}
		},
		
		copyPartNumber() {
			if (!this.fullPartNumber) {
				uni.showToast({ title: 'Please select specifications first', icon: 'none' });
				return;
			}
			uni.setClipboardData({ 
				data: this.fullPartNumber, 
				success: () => uni.showToast({ title: 'Copied', icon: 'success' }) 
			});
		},
		
		// 验证公司名称（blur时触发）
		validateCompany() {
			if (!this.quoteForm.company || this.quoteForm.company.trim() === '') {
				this.quoteFormErrors.company = 'Company name is required';
			} else {
				this.quoteFormErrors.company = '';
			}
		},
		
		// 验证国家（blur时触发）
		validateCountry() {
			if (!this.quoteForm.country || this.quoteForm.country.trim() === '') {
				this.quoteFormErrors.country = 'Country is required';
			} else {
				this.quoteFormErrors.country = '';
			}
		},
		
		// 验证邮箱（blur时触发）
		validateEmail() {
			if (!this.quoteForm.email || this.quoteForm.email.trim() === '') {
				this.quoteFormErrors.email = 'Email is required';
			} else {
				// 验证邮箱格式
				const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
				if (!emailRegex.test(this.quoteForm.email)) {
					this.quoteFormErrors.email = 'Please enter a valid email address';
				} else {
					this.quoteFormErrors.email = '';
				}
			}
		},
		
		// 验证电话（blur时触发）
		validateTel() {
			if (!this.quoteForm.tel || this.quoteForm.tel.trim() === '') {
				this.quoteFormErrors.tel = 'Phone number is required';
			} else {
				this.quoteFormErrors.tel = '';
			}
		},
		
		// 验证整个表单（提交时触发）
		validateQuoteForm() {
			// 触发所有字段的验证
			this.validateCompany();
			this.validateCountry();
			this.validateEmail();
			this.validateTel();
			
			// 检查是否有任何错误
			return !this.quoteFormErrors.company && 
			       !this.quoteFormErrors.country && 
			       !this.quoteFormErrors.email && 
			       !this.quoteFormErrors.tel;
		},
		
		async submitQuote() {
			// 表单验证
			if (!this.validateQuoteForm()) {
				uni.showToast({ 
					title: 'Please fill in all required fields', 
					icon: 'none',
					duration: 2000
				});
				return;
			}
			
			try {
				uni.showLoading({ title: 'Submitting...' });
				
				// Build request data
				const requestData = {
					company: this.quoteForm.company.trim(),
					country: this.quoteForm.country.trim(),
					email: this.quoteForm.email.trim(),
					message: this.quoteForm.message.trim() || '',
					partNumber: this.fullPartNumber,
					tel: this.quoteForm.tel.trim(),
					createBy: 0,
					updateBy: 0
				};
				
				// 调用API
				const response = await submitProductInquiry(requestData);
				
				uni.hideLoading();
				uni.showToast({ title: 'Submitted successfully', icon: 'success' });
				
				// Close popup and reset form
				this.showQuotePopup = false;
				this.quoteForm = { 
					company: '', 
					email: '', 
					message: '',
					country: '',
					tel: ''
				};
				this.quoteFormErrors = {
					company: '',
					country: '',
					email: '',
					tel: ''
				};
				
			} catch (error) {
				uni.hideLoading();
				uni.showToast({ 
					title: error.message || 'Submission failed, please try again', 
					icon: 'none',
					duration: 2000
				});
			}
		},
		
		downloadDoc(doc) {
			if (!doc.url) {
				uni.showToast({ title: 'Document link does not exist', icon: 'none' });
				return;
			}
			
			uni.showToast({ title: `Downloading ${doc.name}`, icon: 'loading', duration: 2000 });
			
			uni.downloadFile({
				url: doc.url,
				success: (res) => {
					if (res.statusCode === 200) {
						uni.hideToast();
						uni.showToast({ title: 'Download complete', icon: 'success', duration: 1500 });
						
						// Open file after download
						setTimeout(() => {
							uni.openDocument({
								filePath: res.tempFilePath,
								showMenu: true,
								success: () => {
									},
								fail: (err) => {
									uni.showToast({ 
										title: 'Unable to open document, please check downloaded files manually', 
										icon: 'none',
										duration: 2000
									});
								}
							});
						}, 1500);
					} else {
						uni.hideToast();
						uni.showToast({ title: 'Download failed, please try again', icon: 'none' });
					}
				},
				fail: (err) => {
					uni.hideToast();
					uni.showToast({ title: 'Download failed, please try again', icon: 'none' });
				}
			});
		},
		
		previewImage(imageUrl) {
			uni.previewImage({
				urls: [imageUrl],
				current: imageUrl
			});
		},
		
		previewProductImage(index) {
			const imageUrls = this.productImages.map(img => img.full);
			uni.previewImage({
				urls: imageUrls,
				current: index
			});
		},
		
		goToProduct(productId) {
			// 跳转到产品详情页
			uni.redirectTo({
				url: `/pages/product-detail/product-detail?id=${productId}`
			});
		},
		
		goToRelatedProductList() {
			// 跳转到产品列表页，显示相同产品类型的产品
			if (this.currentProductType) {
				uni.navigateTo({
					url: `/pages/product-list/product-list?productType=${this.currentProductType}`
				});
			} else {
				uni.navigateTo({
					url: '/pages/product-list/product-list'
				});
			}
		},
		
		scrollToPartBuilder() {
			uni.pageScrollTo({
				selector: '#part-number-builder',
				duration: 500
			});
		},
		
		scrollToDatasheet() {
			this.activeTab = 'downloads';
			uni.pageScrollTo({
				selector: '#datasheet-section',
				duration: 500
			});
		}
	}
}
</script>

<style>
@import './product-detail.css';
</style>
