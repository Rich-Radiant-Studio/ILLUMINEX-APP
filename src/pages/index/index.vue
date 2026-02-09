<template>
	<view class="container">
		<!-- NAVIGATION -->
		<view class="nav">
			<view class="logo-img-wrapper" @click="showLayer('main')">
				<image 
					class="logo-img" 
					src="/static/logo.png" 
					mode="aspectFit"
				></image>
			</view>
			
			<!-- Desktop Navigation Links -->
			<view class="nav-links nav-desktop">
				<text v-for="link in navLinks" :key="link.anchor" class="nav-link" @click="scrollToSection(link.anchor)">{{ link.label }}</text>
				<text class="nav-link" @click="goToProductList">Product Engines</text>
				<text class="nav-link inquiry-link" @click="scrollToSection('inquiry')">Inquiry</text>
			</view>
			
			<!-- Mobile Hamburger Menu Button -->
			<view class="menu-toggle" @click="toggleMenu">
				<view class="menu-bar" :class="{ 'active': menuOpen }"></view>
				<view class="menu-bar" :class="{ 'active': menuOpen }"></view>
				<view class="menu-bar" :class="{ 'active': menuOpen }"></view>
			</view>
		</view>
		
		<!-- Mobile Dropdown Menu -->
		<view class="mobile-menu" :class="{ 'menu-open': menuOpen }">
			<text v-for="link in navLinks" :key="link.anchor" class="mobile-nav-link" @click="handleMobileNav(link.anchor)">{{ link.label }}</text>
			<text class="mobile-nav-link" @click="goToProductList">Product Engines</text>
			<text class="mobile-nav-link inquiry-link" @click="handleMobileNav('inquiry')">Inquiry</text>
		</view>

		<!-- MAIN LAYER - Pull-down Refresh Enabled -->
		<scroll-view 
			v-if="currentLayer === 'main'"
			scroll-y 
			class="main-scroll-view"
			refresher-enabled 
			:refresher-triggered="refreshing"
			@refresherrefresh="onPullDownRefresh"
			@refresherrestore="onRefreshRestore"
		>
			<!-- HERO / BANNER -->
			<view class="hero">
				<!-- Banner Carousel -->
				<swiper 
					v-if="bannerList.length > 0"
					class="banner-swiper" 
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
								@load="handleBannerImageLoad(index, banner)"
							></image>
							<view class="banner-overlay">
								<text v-if="banner.bannerTitle" class="banner-title">{{ banner.bannerTitle }}</text>
								<text v-if="banner.bannerDesc" class="banner-desc">{{ banner.bannerDesc }}</text>
							</view>
						</view>
					</swiper-item>
				</swiper>
				
				<!-- Static Content (displayed when no carousel) -->
				<view v-else class="hero-static">
					<text class="hero-title">BEYOND\nILLUMINATION.</text>
					<text class="hero-desc">Providing 22 years of fire-safety heritage and dual-hub manufacturing resilience to the world's leading lighting brands.</text>
					<button class="btn btn-primary" @click="goToProductList">Product Engine</button>
				</view>
			</view>

			<!-- GLOBAL REDUNDANCY -->
			<view id="redundancy" class="section">
				<text class="section-tag">Logistics Resilience</text>
				<text class="section-title">Global Redundancy</text>
				<view class="hub-grid">
					<view v-for="hub in hubs" :key="hub.title" class="hub-card">
						<text class="hub-card-title">{{ hub.title }}</text>
						<text class="hub-card-location">{{ hub.location }}</text>
						<text class="hub-card-desc">{{ hub.description }}</text>
					</view>
				</view>
			</view>

			<!-- VIDEO SECTION -->
			<view class="video-section">
				<image 
					class="company-video"
					src="/static/video.gif"
					mode="widthFix"
					@error="handleVideoError"
				></image>
			</view>

			<!-- ABOUT -->
			<view id="about" class="section section-grey">
				<text class="section-tag">Our Heritage</text>
				<text class="section-title">The Company (About Us)</text>
				<text class="about-desc">With 22 years of fire-safety heritage, ILX specializes in "Life Safety Engines"—the drivers and modules that power the world's leading lighting brands.</text>
				<button class="btn btn-primary" @click="showLayer('product')">Explore Our Engines</button>
			</view>

			<!-- PATENTS & CERTIFICATION -->
			<view class="section section-black">
				<text class="section-tag">Our Heritage</text>
				<text class="section-title section-title-white">Company Patents & Certification</text>
				<text class="patents-desc">Strategically collaborate with UL and TUV for better quality assuring to access into medium & high end market.</text>
				
				<!-- Certificate Image Grid -->
				<view class="certificates-grid">
					<image 
						v-for="(cert, index) in certificateImages" 
						:key="index" 
						class="certificate-img" 
						:src="cert" 
						mode="aspectFit"
						@click="previewCertificate(index + 1)"
					></image>
				</view>
			</view>

			<!-- HARDWARE STRENGTHS & MANUFACTURING -->
			<view class="section section-grey">
				<text class="section-tag">Manufacturing Excellence</text>
				<text class="section-title">Hardware Strengths & Manufacturing Excellence</text>
				
				<!-- Factory Image Grid -->
				<view class="factory-grid">
					<image 
						v-for="(factory, index) in factoryImages" 
						:key="index" 
						class="factory-img" 
						:src="factory" 
						mode="aspectFill"
						@click="previewFactory(index + 1)"
					></image>
				</view>
			</view>

			<!-- COMPLIANCE -->
			<view id="compliance" class="section black-section">
				<text class="section-tag">Regulatory Authority</text>
				<text class="section-title section-title-white">Compliance Standards</text>
				<view class="comp-grid">
					<view v-for="item in complianceItems" :key="item.title" class="comp-card">
						<text class="comp-card-title">{{ item.title }}</text>
						<text class="comp-card-desc">{{ item.desc }}</text>
					</view>
				</view>
			</view>

			<!-- PRODUCTS PREVIEW -->
			<view id="products-preview" class="section">
				<text class="section-tag">OEM Components</text>
				<text class="section-title">Product Engines</text>
				<view class="product-grid">
					<view v-for="product in productPreviews" :key="product.id" class="product-card" @click="goToProductDetail(product.id)">
						<image 
							v-if="product.image" 
							:src="product.image" 
							class="product-image" 
							mode="aspectFill"
							@error="handleProductImageError(product)"
						></image>
						<text class="product-name">{{ product.name }}</text>
						<text class="product-spec">— {{ product.spec }}</text>
					</view>
				</view>
				<view class="center">
					<button class="btn btn-primary" @click="goToProductList">See More Products</button>
				</view>
			</view>

			<!-- INQUIRY -->
			<view id="inquiry" class="contact-container">
				<view class="inquiry-form">
					<text class="form-title">Partnership Inquiry</text>
					<view class="form-group">
						<text class="form-label">COMPANY NAME</text>
						<input 
							class="form-input" 
							type="text"
							v-model="inquiryForm.company" 
							placeholder="e.g. Acuity Lighting Solutions"
							:focus="false"
							confirm-type="done"
						/>
					</view>
					<view class="form-group">
						<text class="form-label">INQUIRY TYPE</text>
						<picker :range="inquiryTypes" @change="onInquiryTypeChange">
							<view class="form-picker">{{ inquiryForm.inquiryType }}</view>
						</picker>
					</view>
					<view class="form-group">
						<text class="form-label">TARGET ANNUAL VOLUME</text>
						<picker :range="volumeOptions" @change="onVolumeChange">
							<view class="form-picker">{{ inquiryForm.volume }}</view>
						</picker>
					</view>
					<view class="form-group">
						<text class="form-label">TECHNICAL REQUIREMENTS / MESSAGE</text>
						<textarea class="form-textarea" v-model="inquiryForm.message" placeholder="Describe your project footprint, voltage requirements, or battery specifications..." />
					</view>
					<button class="btn btn-submit" @click="submitInquiry">Submit Inquiry</button>
				</view>

				<view class="info-sidebar">
					<text class="sidebar-title">Our Global Reach</text>
					<text class="sidebar-desc">Access 22 years of IP through our dual-hub network, ensuring your supply chain remains tariff-protected and resilient.</text>
					<view class="hub-info">
						<view v-for="info in contactInfo" :key="info.tag" class="address-box">
							<text class="hub-tag">{{ info.tag }}</text>
							<text v-if="info.name" class="hub-name">{{ info.name }}</text>
							<text class="hub-location">{{ info.location }}</text>
							<text class="hub-focus">{{ info.focus }}</text>
						</view>
					</view>
				</view>
			</view>

			<!-- WORKFLOW -->
			<view class="workflow">
				<text class="workflow-tag">Engineering Process</text>
				<text class="workflow-title">From Concept to Compliance</text>
				<view class="workflow-grid">
					<view v-for="step in workflowSteps" :key="step.num" class="step">
						<text class="step-num">{{ step.num }}</text>
						<text class="step-title">{{ step.title }}</text>
					</view>
				</view>
			</view>
		</scroll-view> <!-- End of main scroll-view -->

		<!-- PRODUCT LAYER -->
		<view v-if="currentLayer === 'product'">
			<view class="catalog-header">
				<text class="catalog-tag">OEM Catalog 2026</text>
				<text class="catalog-title">Life Safety Engines</text>
				<text class="catalog-desc">Advanced UL924 and Bluetooth NLC certified hardware.</text>
			</view>

			<view class="engine-list">
				<view v-for="engine in engines" :key="engine.model" class="engine-item">
					<view class="engine-img">
						<text class="engine-type">{{ engine.type }}</text>
					</view>
					<view class="engine-details">
						<text class="engine-model">{{ engine.model }}</text>
						<text class="engine-desc">{{ engine.desc }}</text>
						<view class="tech-specs">
							<text v-for="spec in engine.specs" :key="spec" class="tech-spec">{{ spec }}</text>
						</view>
					</view>
					<view class="engine-actions">
						<button class="btn-sm btn-red">{{ engine.btnText }}</button>
						<button class="btn-sm btn-outline" @click="scrollToSection('inquiry'); showLayer('main')">Request Sample</button>
					</view>
				</view>
			</view>

			<view class="center" style="padding-bottom: 60rpx;">
				<button class="btn btn-black" @click="showLayer('main')">Back to Overview</button>
			</view>
		</view>

		<!-- FOOTER -->
		<view class="footer">
			<text class="footer-text">© 2026 LIXIN & ILLUMINEX. ALL RIGHTS RESERVED.</text>
			<text class="footer-text">INTEGRITY • PRACTICABILITY • SPECIALTY</text>
		</view>
	</view>
</template>

<script>
import { submitPartnershipInquiry, getBannerList, getStrategyList, getComplianceList } from '@/api/index.js'
import { getCache, setCache } from '@/utils/cache.js'
import config from '@/config/api.js'

export default {
	data() {
		return {
			currentLayer: 'main',
			menuOpen: false,
			refreshing: false, // Pull-down refresh state
			bannerList: [],
			certificateImages: [
				'/static/Certificate1.png',
				'/static/Certificate2.png',
				'/static/Certificate3.png',
				'/static/Certificate4.png'
			],
			factoryImages: [
				'/static/factory1.png',
				'/static/factory2.png',
				'/static/factory3.png',
				'/static/factory4.png',
				'/static/factory5.png',
				'/static/factory6.png'
			],
			navLinks: [
				{ label: 'Global Strategy', anchor: 'redundancy' },
				{ label: 'The Company', anchor: 'about' },
				{ label: 'Compliance', anchor: 'compliance' }
			],
			hubs: [],
			complianceItems: [],
			productPreviews: [], // 从API动态加载
			workflowSteps: [
				{ num: '01', title: 'Technical Consultation' },
				{ num: '02', title: 'Rapid Prototyping (Ningbo)' },
				{ num: '03', title: 'UL/CEC Certification' },
				{ num: '04', title: 'Mass Production (Thailand)' }
			],
			engines: [
				{ type: 'DRIVER', model: 'ILX-CP-25W Series', desc: 'High-efficiency emergency LED driver.', specs: ['Input: 120-277VAC', 'Output: 25W Constant'], btnText: 'Data Sheet' },
				{ type: 'BLE NODE', model: 'ILX-MESH-V2', desc: 'Bluetooth NLC module with automated self-testing.', specs: ['Protocol: BLE Mesh', 'Certification: NLC 5.0'], btnText: 'Manual' }
			],
			contactInfo: [
				{ tag: 'R&D & Engineering Hub', name: 'LIXIN ELECTRONICS', location: 'Yuyao, Ningbo, China', focus: 'Focus: Firmware, PCB Design, UL Compliance Testing' },
				{ tag: 'Manufacturing & Export Hub', name: 'ILLUMINEX (ILX)', location: 'Rayong, Thailand', focus: 'Focus: Advanced Assembly, SMT, North American Fulfillment' },
				{ tag: 'Global Sales Support', name: '', location: 'Sales@illuminexem.com', focus: 'Response Time: Within 24 Business Hours' }
			],
			inquiryForm: {
				company: '',
				inquiryType: 'OEM / ODM Engineering Partnership',
				volume: '1,000 - 10,000 Units',
				message: ''
			},
			inquiryTypes: ['OEM / ODM Engineering Partnership', 'Volume Manufacturing Quote', 'Technical Product Support', 'Sample Request'],
			volumeOptions: ['1,000 - 10,000 Units', '10,000 - 50,000 Units', '50,000+ Units']
		}
	},
	onLoad() {
		this.loadBanners()
		this.loadStrategy()
		this.loadCompliance()
		this.loadProductPreviews() // 加载产品预览
	},
	methods: {
		// Pull-down refresh handler
		async onPullDownRefresh() {
			this.refreshing = true;
			try {
				// Clear all cache
				const cacheKeys = ['home_banners', 'home_strategy', 'home_compliance'];
				cacheKeys.forEach(key => {
					uni.removeStorageSync('product_cache_' + key);
					uni.removeStorageSync('product_version_' + key);
				});
				
				// Reload all data
				await Promise.all([
					this.loadBanners(),
					this.loadStrategy(),
					this.loadCompliance()
				]);
				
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
				// Delay closing refresh state
				setTimeout(() => {
					this.refreshing = false;
				}, 500);
			}
		},
		
		// Refresh restore handler
		onRefreshRestore() {
			this.refreshing = false;
		},
		
		async loadBanners() {
			const CACHE_KEY = 'home_banners'
			const VERSION_KEY = 'home_banners_version'
			
			console.log('[Banners] Starting to load banners...')
			
			// 先清除缓存，确保获取最新数据
			const cached = getCache(CACHE_KEY)
			
			if (cached && cached.length > 0) {
				console.log('[Banners] Using cached data, count:', cached.length)
				this.bannerList = cached
				return
			}
			
			try {
				console.log('[Banners] Calling API: getBannerList("home")')
				const response = await getBannerList('home')
				console.log('[Banners] API response:', JSON.stringify(response))
				
				if (response && response.data && Array.isArray(response.data)) {
					console.log('[Banners] API returned', response.data.length, 'banners')
					
					// Check version number
					const serverVersion = response.version || Date.now().toString()
					const cachedVersion = uni.getStorageSync(VERSION_KEY)
					
					// Process banner data - handle comma-separated images
					const processedBanners = []
					response.data.forEach((banner, index) => {
						console.log(`[Banners] Processing banner ${index + 1}:`, banner)
						
						let imgUrls = banner.imgUrl || ''
						console.log('[Banners] Original imgUrl:', imgUrls)
						
						// Split by comma to handle multiple images
						const imageArray = imgUrls.split(',').map(url => url.trim()).filter(url => url)
						console.log('[Banners] Split into', imageArray.length, 'images:', imageArray)
						
						// If no images, skip this banner
						if (imageArray.length === 0) {
							console.warn('[Banners] No images found for banner', index + 1)
							return
						}
						
						// Create a banner item for each image
						imageArray.forEach((imgUrl, imgIndex) => {
							let processedUrl = imgUrl
							
							// Process image URL
							if (imgUrl.startsWith('http://') || imgUrl.startsWith('https://')) {
								// Already a complete URL, use as is
								processedUrl = imgUrl
								console.log('[Banners] Complete URL:', processedUrl)
							} else if (imgUrl.startsWith('/')) {
								// Absolute path, add base URL
								processedUrl = config.imageBaseUrl + imgUrl
								console.log('[Banners] Absolute path, processed to:', processedUrl)
							} else {
								// Relative path, add base URL
								processedUrl = config.imageBaseUrl + '/' + imgUrl
								console.log('[Banners] Relative path, processed to:', processedUrl)
							}
							
							const bannerItem = {
								...banner,
								imgUrl: processedUrl,
								bannerTitle: banner.bannerTitle || '',
								bannerDesc: banner.bannerDesc || ''
							}
							
							console.log(`[Banners] Created banner item ${imgIndex + 1}:`, bannerItem)
							processedBanners.push(bannerItem)
						})
					})
					
					this.bannerList = processedBanners
					console.log('[Banners] Final bannerList:', this.bannerList)
					console.log('[Banners] Successfully loaded', this.bannerList.length, 'banner images')
					
					// Shorten cache time to 2 hours
					setCache(CACHE_KEY, this.bannerList, 2 * 60 * 60 * 1000)
					uni.setStorageSync(VERSION_KEY, serverVersion)
				} else {
					console.warn('[Banners] No data or invalid response format:', response)
					console.warn('[Banners] response.data is array?', Array.isArray(response?.data))
				}
			} catch (error) {
				console.error('[Banners] Failed to load:', error)
				console.error('[Banners] Error details:', JSON.stringify(error))
				// Don't display carousel on failure
			}
		},
		async loadStrategy() {
			const CACHE_KEY = 'home_strategy'
			const VERSION_KEY = 'home_strategy_version'
			const cached = getCache(CACHE_KEY)
			
			if (cached) {
				this.hubs = cached
				return
			}
			
			try {
				const response = await getStrategyList()
				if (response.data && Array.isArray(response.data)) {
					// Check version number
					const serverVersion = response.version || Date.now().toString()
					const cachedVersion = uni.getStorageSync(VERSION_KEY)
					
					this.hubs = response.data.map(item => ({
						title: item.title || '',
						location: item.name || '',
						description: item.desc || ''
					}))
					
					// Shorten cache time to 2 hours
					setCache(CACHE_KEY, this.hubs, 2 * 60 * 60 * 1000)
					uni.setStorageSync(VERSION_KEY, serverVersion)
				}
			} catch (error) {
				this.hubs = [
					{ title: 'Engineering Hub (China)', location: 'LIXIN (Ningbo)', description: 'Our IP powerhouse. 15 R&D engineers focusing on custom firmware, UL924 compliance, and modular circuit architecture.' },
					{ title: 'Production Hub (Thailand)', location: 'ILLUMINEX (Rayong)', description: 'Our 100% Section 301 Tariff-mitigated facility. Automated SMT lines and final assembly for the North American market.' }
				]
			}
		},
		async loadCompliance() {
			const CACHE_KEY = 'home_compliance'
			const VERSION_KEY = 'home_compliance_version'
			const cached = getCache(CACHE_KEY)
			
			if (cached) {
				this.complianceItems = cached
				return
			}
			
			try {
				const response = await getComplianceList()
				if (response.data && Array.isArray(response.data)) {
					// Check version number
					const serverVersion = response.version || Date.now().toString()
					const cachedVersion = uni.getStorageSync(VERSION_KEY)
					
					this.complianceItems = response.data.map(item => ({
						title: item.name || '',
						desc: item.desc || ''
					}))
					
					// Shorten cache time to 2 hours
					setCache(CACHE_KEY, this.complianceItems, 2 * 60 * 60 * 1000)
					uni.setStorageSync(VERSION_KEY, serverVersion)
				}
			} catch (error) {
				this.complianceItems = [
					{ title: 'UL 924 & NFPA 101', desc: 'Certified egress path safety.' },
					{ title: 'BLE MESH NLC', desc: 'Bluetooth Networked Lighting Control.' },
					{ title: 'CEC TITLE 20', desc: 'California Energy Commission compliant.' }
				]
			}
		},
		async loadProductPreviews() {
			try {
				console.log('[Product Previews] Loading random products...');
				
				// Import getProductList API
				const { getProductList } = await import('@/api/index.js');
				
				// Request product list, get more products for random selection
				const response = await getProductList({ pageIndex: 1, pageSize: 20 });
				
				console.log('[Product Previews] API response:', response);
				
				if (response.data && response.data.list && response.data.list.length > 0) {
					const allProducts = response.data.list;
					
					// Randomly shuffle array
					const shuffled = allProducts.sort(() => 0.5 - Math.random());
					
					// Take first 3 products
					const selectedProducts = shuffled.slice(0, 3);
					
					this.productPreviews = selectedProducts.map(item => {
						// Process spec information
						let spec = '';
						if (item.productSpecs && item.productSpecs.length > 0) {
							spec = item.productSpecs[0].desc || item.productSpecs[0].ratedPower || '';
						}
						
						// Process product image
						let imageUrl = '';
						if (item.productImgs && typeof item.productImgs === 'string' && item.productImgs.trim() !== '') {
							const imgs = item.productImgs.split(',');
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
							id: item.id,
							name: item.productName || 'Product',
							spec: spec || 'View Details',
							image: imageUrl
						};
					});
					
					console.log('[Product Previews] Loaded', this.productPreviews.length, 'products');
				} else {
					// If API fails, use default data
					console.warn('[Product Previews] Using default data');
					this.productPreviews = [
						{ id: 1, name: 'Universal EM Driver', spec: '5W-25W Constant Power' },
						{ id: 2, name: 'BLE Mesh Module', spec: 'Automated NFPA Testing' },
						{ id: 3, name: 'LiFePO4 Packs', spec: '10-Year Service Life' }
					];
				}
			} catch (error) {
				console.error('[Product Previews] Failed to load:', error);
				// Use default data
				this.productPreviews = [
					{ id: 1, name: 'Universal EM Driver', spec: '5W-25W Constant Power' },
					{ id: 2, name: 'BLE Mesh Module', spec: 'Automated NFPA Testing' },
					{ id: 3, name: 'LiFePO4 Packs', spec: '10-Year Service Life' }
				];
			}
		},
		handleVideoError(e) {
			// Video loading error handler
		},
		handleBannerImageError(index, banner) {
			console.error('[Banner Image] Failed to load image:', {
				index: index,
				bannerId: banner.bannerId,
				imgUrl: banner.imgUrl,
				bannerTitle: banner.bannerTitle
			})
		},
		handleBannerImageLoad(index, banner) {
			console.log('[Banner Image] Successfully loaded image:', {
				index: index,
				bannerId: banner.bannerId,
				imgUrl: banner.imgUrl
			})
		},
		handleProductImageError(product) {
			console.error('[Product Image] Failed to load image:', {
				id: product.id,
				name: product.name,
				imgUrl: product.image
			})
		},
		previewCertificate(index) {
			uni.previewImage({
				current: index - 1,
				urls: this.certificateImages
			});
		},
		previewFactory(index) {
			uni.previewImage({
				current: index - 1,
				urls: this.factoryImages
			});
		},
		toggleMenu() {
			this.menuOpen = !this.menuOpen;
		},
		handleMobileNav(anchor) {
			this.menuOpen = false;
			this.scrollToSection(anchor);
		},
		handleMobileProduct() {
			this.menuOpen = false;
			this.goToProductList();
		},
		showLayer(layer) {
			this.currentLayer = layer;
			uni.pageScrollTo({ scrollTop: 0, duration: 300 });
		},
		scrollToSection(id) {
			// Use uni.createSelectorQuery to get element position in uni-app
			const query = uni.createSelectorQuery().in(this);
			query.select('#' + id).boundingClientRect(data => {
				if (data) {
					uni.pageScrollTo({ scrollTop: data.top, duration: 300 });
				}
			}).exec();
		},
		onInquiryTypeChange(e) {
			this.inquiryForm.inquiryType = this.inquiryTypes[e.detail.value];
		},
		onVolumeChange(e) {
			this.inquiryForm.volume = this.volumeOptions[e.detail.value];
		},
		async submitInquiry() {
			if (!this.inquiryForm.company) {
				uni.showToast({ title: 'Please enter company name', icon: 'none' });
				return;
			}
			
			try {
				uni.showLoading({ title: 'Submitting...' });
				
				const requestData = {
					companyName: this.inquiryForm.company,
					content: this.inquiryForm.message || '',
					inquiryType: this.inquiryForm.inquiryType,
					tavType: this.inquiryForm.volume,
					createBy: 0,
					updateBy: 0
				};
				
				await submitPartnershipInquiry(requestData);
				
				uni.hideLoading();
				uni.showToast({ title: 'Inquiry submitted successfully!', icon: 'success' });
				
				this.inquiryForm = { 
					company: '', 
					inquiryType: 'OEM / ODM Engineering Partnership', 
					volume: '1,000 - 10,000 Units', 
					message: '' 
				};
			} catch (error) {
				uni.hideLoading();
			}
		},
		goToProductList() {
			uni.navigateTo({ url: '/pages/product-list/product-list' });
		},
		goToProductDetail(id) {
			uni.navigateTo({ url: '/pages/product-detail/product-detail?id=' + id });
		}
	}
}
</script>

<style>
@import './index.css';
</style>
