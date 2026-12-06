// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

const site = 'https://docs.furinafans.com';
const ogImage = new URL('/og.png', site).href;

// https://astro.build/config
export default defineConfig({
	site,
	vite: {
		plugins: [
			{
				// dev 服务器返回 YAML 时不带 charset，浏览器会误判编码导致中文乱码。
				name: 'yaml-utf8-charset',
				configureServer(server) {
					server.middlewares.use((req, res, next) => {
						if (req.url && /\.ya?ml(\?|$)/.test(req.url)) {
							const setHeader = res.setHeader.bind(res);
							res.setHeader = (name, value) =>
								setHeader(
									name,
									name.toLowerCase() === 'content-type' && typeof value === 'string' && !/charset/i.test(value)
										? `${value}; charset=utf-8`
										: value,
								);
						}
						next();
					});
				},
			},
		],
	},
	integrations: [
		starlight({
			title: 'FufuDocs',
			description: 'Furinafans 项目文档中心',
			locales: { root: { label: '简体中文', lang: 'zh-CN' } },
			// 在文档页脚显示内容最后更新时间。
			lastUpdated: true,
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/furinafans/FufuDocs' }],
			// 由 src/pages/404.astro 生成 Pages 使用的 404.html。
			disable404Route: true,
			routeMiddleware: './src/project-navigation.ts',
			// 替换页面布局和导航外壳，继续复用 Starlight 的搜索、主题和目录组件。
			components: {
				Head: './src/components/Head.astro',
				Header: './src/components/Header.astro',
				Sidebar: './src/components/Sidebar.astro',
				TwoColumnContent: './src/components/DocsLayout.astro',
			},
			customCss: ['./src/styles/docs.css', './src/styles/sidebar.css'],
			// 首屏绘制前恢复侧栏状态，避免正文在加载时跳动。
			head: [
				{
					tag: 'script',
					content:
						"try{if(localStorage.getItem('fufudocs-sidebar')==='collapsed')document.documentElement.setAttribute('data-sidebar-collapsed','')}catch(e){}",
				},
				{ tag: 'meta', attrs: { property: 'og:image', content: ogImage } },
				{ tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
				{ tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
				{
					tag: 'meta',
					attrs: { property: 'og:image:alt', content: 'FufuDocs · Furinafans 项目文档中心' },
				},
				{ tag: 'meta', attrs: { name: 'twitter:image', content: ogImage } },
				{
					tag: 'meta',
					attrs: { name: 'twitter:image:alt', content: 'FufuDocs · Furinafans 项目文档中心' },
				},
			],
			// 每个项目单独生成目录，以便按项目路径显示导航。
			sidebar: [
				{ autogenerate: { directory: 'fufulinks' } },
			],
		}),
	],
});
