// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://astro.build/config
export default defineConfig({
	site: 'https://docs.furinafans.com',
	integrations: [
		starlight({
			title: 'FufuDocs',
			description: 'Furinafans 项目文档中心',
			locales: { root: { label: '简体中文', lang: 'zh-CN' } },
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/furinafans/FufuDocs' }],
			// 由 src/pages/404.astro 生成 Pages 使用的 404.html。
			disable404Route: true,
			routeMiddleware: './src/project-navigation.ts',
			// 每个项目单独生成目录，以便按项目路径显示导航。
			sidebar: [
				{ autogenerate: { directory: 'fufulinks' } },
			],
		}),
	],
});
