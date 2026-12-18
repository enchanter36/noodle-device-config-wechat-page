const Debug = true
let systemConfig = {
	devBaseUrl: '',
}
if (Debug) {
	// 开发环境
	systemConfig.devBaseUrl = 'https://iottest.langcoo.net/noodle-prod-mini-api';
} else {
	// 生产环境
	systemConfig.devBaseUrl = 'https://iot.langcoo.net/noodle-prod-mini-api';
}
export const devBaseUrl = systemConfig.devBaseUrl;
export default systemConfig;
