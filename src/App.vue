<script>
export default {
	onLaunch: function() {
		// App launch
	},
	onShow: function() {
		// App show
	},
	onHide: function() {
		// App hide
	}
}
</script>

<style lang="scss">
/* Global styles */
page {
	font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
	font-size: 28rpx;
	line-height: 1.6;
	color: #333333;
	background-color: #ffffff;
}

/* Theme color variables */
:root {
	--primary-red: #C41E3A;
	--safety-red: #d32f2f;
	--black: #000000;
	--white: #ffffff;
	--gray-50: #f9fafb;
	--gray-100: #f3f4f6;
	--gray-200: #e5e7eb;
	--gray-400: #9ca3af;
	--gray-500: #6b7280;
	--gray-600: #4b5563;
	--gray-900: #111827;
}

/* Common styles */
.text-primary { color: var(--primary-red); }
.bg-primary { background-color: var(--primary-red); }
.text-white { color: var(--white); }
.text-gray { color: var(--gray-500); }
</style>
