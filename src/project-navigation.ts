import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

export const onRequest = defineRouteMiddleware(({ locals }) => {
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
});
