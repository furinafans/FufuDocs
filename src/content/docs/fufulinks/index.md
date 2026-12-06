---
title: FFLink API 文档
description: 使用 FufuLinks 公共 API 读取已发布友链、查询标签和统计数据。
sidebar:
  order: 1
  attrs:
    data-icon: open-book
---

## 概览

FufuLinks 的公开读取接口提供已发布友链、标签和统计数据。友链使用 FFLink（JSON）格式。

- BaseURL：`https://links.furina.blog`
- 读取接口无需认证，支持浏览器跨域请求。
- 完整规范：[OpenAPI（YAML）](/fufulinks/api/openapi.yaml)、[FFLink JSON Schema](/fufulinks/schema/fflink.schema.json)

```sh title="请求示例 · cURL" wrap
curl https://links.furina.blog/api/v1/links
```

```json title="响应示例 · JSON" wrap
[
  {
    "title": "独立博客",
    "imgurl": "https://blog.example.org/avatar.png",
    "desc": "记录技术与生活。",
    "siteurl": "https://blog.example.org/",
    "tags": ["technology"]
  }
]
```

## FFLink 数据格式

<span id="format"></span>

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `title` | string | 是 | 站点名称。 |
| `imgurl` | string | 是 | 头像地址，仅支持 HTTPS。 |
| `desc` | string | 是 | 站点简介。 |
| `siteurl` | string | 是 | 站点地址，仅支持 HTTPS。 |
| `tags` | string[] | 否 | 标签编码列表。 |

## 读取友链

<span id="endpoints"></span>

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| <span class="fufu-method" data-method="GET">GET</span> | `/api/v1/links` | 友链列表，返回 FFLink 数组，无结果时返回 `[]`。 |
| <span class="fufu-method" data-method="GET">GET</span> | `/api/v1/links/{id}` | 单条友链，返回 FFLink 对象。`id` 为正整数。 |
| <span class="fufu-method" data-method="GET">GET</span> | `/api/v1/categories` | 标签列表，每项含 `code` 和 `name`，按 `code` 升序。 |
| <span class="fufu-method" data-method="GET">GET</span> | `/api/v1/stats` | 统计信息，如 `{"publishedLinks": 128}`。 |

参数无效返回 `400`，`/links/{id}` 找不到已发布友链时返回 `404`。

<span id="pagination"></span>

### 筛选与分页

<span class="fufu-method" data-method="GET">GET</span> <code class="fufu-api-path">/api/v1/links</code> 支持以下查询参数：

| 参数 | 说明 |
| --- | --- |
| `category` | 按标签编码筛选，区分大小写。可用编码来自 `/api/v1/categories`。 |
| `limit` | 每页条数，`1`–`100`，默认 `20`。 |
| `cursor` | 翻页游标。首页不传，后续页传上一页响应头 `X-Next-Cursor` 的值，并保持其余参数不变。 |

响应带有 `X-Next-Cursor` 表示还有下一页，没有则已是最后一页。游标是不透明的，原样传回即可。

## 接入建议

API 只提供数据，请求时机、缓存策略和渲染方式由接入方自行决定。常见的接入方式有两种：

- **仅在构建时获取。** 友链随站点构建更新，页面展示不依赖 API 的可用性。适合友链变动不频繁的站点。
- **构建时获取，浏览器端按需刷新。** 页面先展示构建时的数据，再由浏览器更新，需要站点自行在页面脚本中实现。适合希望友链变动更快呈现的站点。

<span id="firefly"></span>

## 在 Firefly 中使用

Firefly 的友链页默认读取 `src/config/friendsConfig.ts` 中的本地配置。以下两种方式都基于现有版本，无需升级主题。

### 方式一：构建时从 API 获取

修改 `src/pages/friends.astro`，将 frontmatter 中的 `const items = getEnabledFriends();` 替换为：

```ts title="src/pages/friends.astro" wrap
const FFLINK_URL = "https://links.furina.blog/api/v1/links?limit=100";

async function fetchFriends() {
	try {
		const links = [];
		let cursor = "";
		do {
			const url = cursor
				? `${FFLINK_URL}&cursor=${encodeURIComponent(cursor)}`
				: FFLINK_URL;
			const res = await fetch(url);
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			links.push(...(await res.json()));
			cursor = res.headers.get("X-Next-Cursor") ?? "";
		} while (cursor);
		return links.map((link) => ({
			...link,
			tags: link.tags ?? [],
			weight: 0,
			enabled: true,
		}));
	} catch (error) {
		console.warn("[友链] 获取失败，改用本地配置：", error);
		return getEnabledFriends();
	}
}

const items = await fetchFriends();
```

- 友链在每次构建时更新，页面内容不依赖访客访问时 API 是否可用。
- 请求失败时回退到 `friendsConfig.ts` 中已启用的友链，构建不会因此中断。
- 列表保持 API 返回的顺序，不再按 `weight` 排序。
- 标签显示的是标签编码。需要显示名称时，可另行请求 `/api/v1/categories` 做映射。

### 方式二：导出静态快照

希望使用固定的完整列表、不在构建时请求 API 时：

1. 打开[友链快照](https://furina.blog/snapshot)，点击「查询全部友链」。
2. 勾选要保留的站点，导出 `friendsConfig` 声明。
3. 用导出的内容替换 `src/config/friendsConfig.ts` 中对应的声明。

友链变动后需要重新导出。
