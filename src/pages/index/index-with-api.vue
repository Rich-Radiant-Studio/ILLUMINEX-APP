<template>
	<view class="container">
		<!-- NAVIGATION -->
		<view class="nav">
			<text class="logo" @click="showLayer('main')">ILLUMINEX<text class="logo-dot">.</text></text>
			
			<!-- 桌面端导航链接 -->
			<view class="nav-links nav-desktop">
				<text v-for="link in navLinks" :key="link.anchor" class="nav-link" @click="scrollToSection(link.anchor)">{{ link.label }}</text>
				<text class="nav-link" @click="goToProductList">Product Engines</text>
				<text class="nav-link inquiry-link" @click="scrollToSection('inquiry')">Inquiry</text>
			</view>
			
			<!-- 移动端汉堡菜单按钮 -->
			<view class="menu-toggle" @click="toggleMenu">
				<view class="menu-bar" :class="{ 'active': menuOpen }"></view>
				<view class="menu-bar" :class="{ 'active': menuOpen }"></view>
				<view class="menu-bar" :class="{ 'active': menuOpen }"></view>
			</view>
		</view>
		
		<!-- 移动端下拉菜单 -->
		<view class="mobile-menu" :class="{ 'menu-open': menuOpen }">
			<text v-for="link in navLinks" :key="link.anchor" class="mobile-nav-link" @click="handleMobileNav(link.anchor)">{{ link.label }}</text>
			<text class="mobile-nav-link" @click="goToProductList">Product Engines</text>
			<text class="mobile-nav-link inquiry-link" @click="handleMobileNav('inquiry')">Inquiry</text>
		</view>

		<!-- MAIN LAYER -->
		<view v-if="currentLayer === 'main'">
			<!-- HERO -->
			<view class="hero">
				<text class="hero-title">BEYOND\nILLUMINATION.</text>
				<text class="hero-desc">Providing 22 years of fire-safety heritage and dual-hub manufacturing resilience to the world's leading lighting brands.</text>
				<button class="btn btn-primary" @click="goToProductList">Product Engine</button>
			</view>

			<!-- 轮播图区域 - 使用接口数据 -->
			<view v-if="bannerList.length > 0" class="banner-section">
				<swiper class="banner-swiper" :indicator-dots="true" :autoplay="true" :interval="3000" :duration="500">
					<swiper-item v-for="banner in bannerList" :key="banner.id">
						<image :src="banner.image" class="banner-image" mode="aspectFill"></image>
						<view class="banner-content">
							<text class="banner-title">{{ banner.title }}</text>
							<text class="banner-desc">{{ banner.description }}</text>
						</view>
					</swiper-item>
				</swiper>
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

			<!-- ABOUT -->
			<view id="about" class="section section-grey">
				<text class="section-tag">Our Heritage</text>
				<text class="section-title">The Company (About Us)</text>
				<text class="about-desc">With 22 years of fire-safety heritage, ILX specializes in "Life Safety Engines"—the drivers and modules that power the world's leading lighting brands.</text>
				<button class="btn btn-primary" @click="showLayer('product')">Explore Our Engines</button>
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

			<!-- 推荐产品区域 - 使用接口数据 -->
			<view id="products-preview" class="section">
				<text class="section-tag">OEM Components</text>
				<text class="section-title">Product Engines</text>
				<view class="product-grid">
					<view v-for="product in recommendProducts" :key="product.id" class="product-card" @click="goToProductDetail(product.id)">
						<image v-if="product.image" :src="product.image" class="product-image" mode="aspectFill"></image>
						<text class="product-name">{{ product.name }}</text>
						<text class="product-spec">— {{ product.spec || product.description }}</text>
						<text class="product-price">¥{{ product.price }}</text>
					</view>
				</view>
				<view class="center">
					<button class="btn btn-primary" @click="goToProductList">See More Products</button>
				</view>
			</view>

			<!-- 新闻资讯区域 - 使用接口数据 -->
			<view v-if="newsList.length > 0" class="news-section section">
				<text class="section-tag">Latest News</text>
				<text class="section-title">Company News</text>
				<view class="news-grid">
					<view v-for="news in newsList" :key="news.id" class="news-card" @click="viewNewsDetail(news.id)">
						<image v-if="news.image" :src="news.image" class="news-image" mode="aspectFill"></image>
						<view class="news-content">
							<text class="news-title">{{ news.title }}</text>
							<text class="news-summary">{{ news.summary }}</text>
							<text class="news-date">{{ formatDate(news.publishTime) }}</text>
						</view>
					</view>
				</view>
			</view>

			<!-- INQUIRY -->
			<view id="inquiry" class="contact-container">
				<view class="inquiry-form">
					<text class="form-title">Partnership Inquiry</text>
					<view class="form-group">
						<text class="form-label">COMPANY NAME</text>
						<input class="form-input" v-model="inquiryForm.company" placeholder="e.g. Acuity Lighting Solutions" />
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
					<button class="btn btn-submit" @click="submitInquiry" :disabled="submitting">
						{{ submitting ? 'Submitting...' : 'Submit Inquiry' }}
					</button>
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
		</view>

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
// 导入接口
import { homeApi, productApi, commonApi } from '@/api/index.js'

export default {
	data() {
		return {
			currentLayer: 'main',
			menuOpen: false,
			submitting: false,
			
			// 接口数据
			bannerList: [],        // 轮播图数据
			recommendProducts: [], // 推荐产品数据
			newsList: [],         // 新闻列表数据
			
			// 静态数据
			navLinks: [
				{ label: 'Global Strategy', anchor: 'redundancy' },
				{ label: 'The Company', anchor: 'about' },
				{ label: 'Compliance', anchor: 'compliance' }
			],
			hubs: [
				{ title: 'Engineering Hub (China)', location: 'LIXIN (Ningbo)', description: 'Our IP powerhouse. 15 R&D engineers focusing on custom firmware, UL924 compliance, and modular circuit architecture.' },
				{ title: 'Production Hub (Thailand)', location: 'ILLUMINEX (Rayong)', description: 'Our 100% Section 301 Tariff-mitigated facility. Automated SMT lines and final assembly for the North American market.' }
			],
			complianceItems: [
				{ title: 'UL 924 & NFPA 101', desc: 'Certified egress path safety.' },
				{ title: 'BLE MESH NLC', desc: 'Bluetooth Networked Lighting Control.' },
				{ title: 'CEC TITLE 20', desc: 'California Energy Commission compliant.' }
			],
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
	
	async onLoad() {
		// 页面加载时获取数据
		await this.loadPageData()
	},
	
	methods: {
		// 加载页面数据
		async loadPageData() {
			try {
				// 并行请求多个接口
				const [bannerRes, recommendRes, newsRes] = await Promise.allSettled([
					homeApi.getBanner(),
					homeApi.getRecommend({ limit: 6 }),
					homeApi.getNews({ limit: 4 })
				])
				
				// 处理轮播图数据
				if (bannerRes.status === 'fulfilled') {
					this.bannerList = bannerRes.value.data || []
				}
				
				// 处理推荐产品数据
				if (recommendRes.status === 'fulfilled') {
					this.recommendProducts = recommendRes.value.data || []
				}
				
				// 处理新闻数据
				if (newsRes.status === 'fulfilled') {
					this.newsList = newsRes.value.data || []
				}
				
			} catch (error) {
				// 加载失败处理
			}
		},
		
		// 提交询价表单
		async submitInquiry() {
			if (!this.inquiryForm.company) {
				uni.showToast({ title: 'Please enter company name', icon: 'none' })
				return
			}
			
			this.submitting = true
			
			try {
				const res = await commonApi.feedback({
					type: 'inquiry',
					company: this.inquiryForm.company,
					inquiryType: this.inquiryForm.inquiryType,
					volume: this.inquiryForm.volume,
					message: this.inquiryForm.message,
					submitTime: new Date().toISOString()
				})
				
				uni.showToast({ 
					title: 'Inquiry submitted successfully!', 
					icon: 'success' 
				})
				
				// 重置表单
				this.inquiryForm = { 
					company: '', 
					inquiryType: 'OEM / ODM Engineering Partnership', 
					volume: '1,000 - 10,000 Units', 
					message: '' 
				}
				
			} catch (error) {
				// 提交失败处理
				uni.showToast({ 
					title: 'Submit failed, please try again', 
					icon: 'none' 
				})
			} finally {
				this.submitting = false
			}
		},
		
		// 查看新闻详情
		viewNewsDetail(newsId) {
			uni.navigateTo({ 
				url: `/pages/news-detail/news-detail?id=${newsId}` 
			})
		},
		
		// 格式化日期
		formatDate(dateString) {
			if (!dateString) return ''
			const date = new Date(dateString)
			return date.toLocaleDateString('en-US', { 
				year: 'numeric', 
				month: 'short', 
				day: 'numeric' 
			})
		},
		
		// 其他方法保持不变
		toggleMenu() {
			this.menuOpen = !this.menuOpen
		},
		handleMobileNav(anchor) {
			this.menuOpen = false
			this.scrollToSection(anchor)
		},
		showLayer(layer) {
			this.currentLayer = layer
			uni.pageScrollTo({ scrollTop: 0, duration: 300 })
		},
		scrollToSection(id) {
			const query = uni.createSelectorQuery().in(this)
			query.select('#' + id).boundingClientRect(data => {
				if (data) {
					uni.pageScrollTo({ scrollTop: data.top, duration: 300 })
				}
			}).exec()
		},
		onInquiryTypeChange(e) {
			this.inquiryForm.inquiryType = this.inquiryTypes[e.detail.value]
		},
		onVolumeChange(e) {
			this.inquiryForm.volume = this.volumeOptions[e.detail.value]
		},
		goToProductList() {
			uni.navigateTo({ url: '/pages/product-list/product-list' })
		},
		goToProductDetail(id) {
			uni.navigateTo({ url: '/pages/product-detail/product-detail?id=' + id })
		}
	}
}
</script>

<style>
@import './index.css';

/* 新增样式 */
.banner-section {
	margin: 40rpx 0;
}

.banner-swiper {
	height: 400rpx;
}

.banner-image {
	width: 100%;
	height: 100%;
}

.banner-content {
	position: absolute;
	bottom: 0;
	left: 0;
	right: 0;
	background: linear-gradient(transparent, rgba(0,0,0,0.7));
	padding: 60rpx 40rpx 40rpx;
	color: white;
}

.banner-title {
	font-size: 36rpx;
	font-weight: bold;
	margin-bottom: 20rpx;
}

.banner-desc {
	font-size: 28rpx;
	opacity: 0.9;
}

.product-image {
	width: 100%;
	height: 200rpx;
	border-radius: 8rpx;
	margin-bottom: 20rpx;
}

.product-price {
	color: #e74c3c;
	font-weight: bold;
	font-size: 32rpx;
	margin-top: 10rpx;
}

.news-section {
	background: #f8f9fa;
}

.news-grid {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(300rpx, 1fr));
	gap: 40rpx;
	margin-top: 60rpx;
}

.news-card {
	background: white;
	border-radius: 12rpx;
	overflow: hidden;
	box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.1);
	cursor: pointer;
	transition: transform 0.3s ease;
}

.news-card:hover {
	transform: translateY(-10rpx);
}

.news-image {
	width: 100%;
	height: 200rpx;
}

.news-content {
	padding: 30rpx;
}

.news-title {
	font-size: 32rpx;
	font-weight: bold;
	margin-bottom: 20rpx;
	line-height: 1.4;
}

.news-summary {
	font-size: 28rpx;
	color: #666;
	line-height: 1.5;
	margin-bottom: 20rpx;
}

.news-date {
	font-size: 24rpx;
	color: #999;
}
</style>