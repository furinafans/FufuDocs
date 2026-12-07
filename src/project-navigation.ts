import { getCollection } from 'astro:content';
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

/**
 * 文档布局：
 * - auto：项目只有一个可导航页面时不渲染左栏，多于一个时渲染。
 * - compact：始终不渲染左栏。
 * - standard：始终渲染项目左栏（splash 页面除外）。
 */
type ProjectLayout = 'auto' | 'compact' | 'standard';

// 产品注册表，按需声明 layout，未声明时使用 auto。
const projects: Record<string, { layout?: ProjectLayout }> = {
	fufulinks: {},
	fufumail: {},
};

type SidebarEntry = App.Locals['starlightRoute']['sidebar'][number];
type SidebarLink = Extract<SidebarEntry, { type: 'link' }>;

const flatten = (entries: SidebarEntry[]): SidebarLink[] =>
	entries.flatMap((entry) => (entry.type === 'link' ? [entry] : flatten(entry.entries)));

// 已发布文档的 id 集合，用于排除草稿和外部链接。隐藏页面不会进入自动生成的侧栏。
const getPublishedIds = async () =>
	new Set((await getCollection('docs', ({ data }) => !data.draft)).map(({ id }) => id));

const toId = (href: string) => decodeURI(href.split(/[?#]/)[0]).replace(/^\/+|\/+$/g, '');

export const onRequest = defineRouteMiddleware(async ({ locals }) => {
	const route = locals.starlightRoute;
	const [project] = route.id.split('/');
	const { prev, next } = route.pagination;

	// 侧栏和翻页都以项目目录为边界，站点标题链接仍指向文档中心。
	route.sidebar = route.sidebar.filter((entry) =>
		'autogenerate' in entry && entry.autogenerate.directory === project
	);
	route.pagination = {
		prev: prev && 'autogenerate' in prev && prev.autogenerate.directory === project ? prev : undefined,
		next: next && 'autogenerate' in next && next.autogenerate.directory === project ? next : undefined,
	};

	if (!route.hasSidebar) return;
	const layout = projects[project]?.layout ?? 'auto';
	if (layout === 'standard') return;
	if (layout === 'compact') {
		route.hasSidebar = false;
		return;
	}

	// 按去重后的已发布文档页面计数，只有一个页面时左栏没有导航价值。
	const published = await getPublishedIds();
	const pages = new Set(flatten(route.sidebar).map(({ href }) => toId(href)).filter((id) => published.has(id)));
	route.hasSidebar = pages.size > 1;
});
