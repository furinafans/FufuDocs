---
title: FFLink API 文档
description: 在 Firefly 中订阅 FufuLinks 的公共友链，或通过 HTTP API 读取目录和提交申请。
sidebar:
  order: 1
---

[OpenAPI 契约](/fufulinks/api/openapi.yaml) · [FFLink JSON Schema](/fufulinks/schema/fflink.schema.json)

<!-- 保留旧 /docs 页面链接使用的锚点。 -->
<span id="firefly"></span>

## 在 Firefly 中动态订阅

在支持远程 FFLink 的 Firefly 站点中，打开 `src/config/friendsConfig.ts`，在 `friendsPageConfig` 中设置 `remote`。

```ts
remote: {
  enable: true,
  url: "https://links.furina.blog/api/v1/links?limit=100",
  dynamic: true,
  cacheTTL: 300,
},
```

`dynamic` 开启浏览器刷新，`cacheTTL` 以秒为单位。通过 API 拉取完整目录时，按 `X-Next-Cursor` 翻页。

### 导出静态快照

在[友链快照](https://furina.blog/snapshot)点击「查询全部友链」。同一浏览器每 30 秒可发起一次完整查询，成功的结果存在 IndexedDB，分页失败时保留上次结果。

勾选要保留的站点，导出并复制生成的 `friendsConfig` 声明，替换 Firefly 的 `src/config/friendsConfig.ts` 中对应的声明。导出保留 FFLink 字段，缺省的 `tags` 使用空数组，并补上 `weight: 0` 和 `enabled: true`。

<span id="endpoints"></span>

## 公开接口

API 基址为 `https://links.furina.blog`。读取接口无需登录，支持浏览器跨域请求。

| 方法 | 路径 | 行为 |
| --- | --- | --- |
| GET | `/api/v1/links` | 按内部权重降序读取已发布友链，同权重按友链 ID 降序，支持标签筛选与分页。 |
| GET | `/api/v1/links/{id}` | 按正整数 ID 查询一条已发布友链。找不到时返回 HTTP 404。 |
| GET | `/api/v1/categories` | 读取标签列表。每项包含 `code`（编码）与 `name`（名称）。 |
| GET | `/api/v1/stats` | 读取已发布友链总数，字段为 `publishedLinks`。 |
| POST | `/api/v1/applications` | 提交 FFLink 字段。成功返回 HTTP 201，回执包含 `id` 和 `status: PENDING`。重复申请返回 HTTP 409。 |

提交时可选填有效的联系邮箱 `email`，最多 254 个字符。空值按未填写保存，邮箱仅用于申请记录。也可使用[申请表单](https://furina.blog/apply)。

<span id="pagination"></span>

## 筛选与分页

| 参数 | 含义 |
| --- | --- |
| `limit` | 每页条数。默认 20，可填 1 至 100 的整数。 |
| `category` | 区分大小写，匹配 FFLink `tags` 中的任一标签编码。 |
| `cursor` | 首页省略。读取下一页时，沿用原筛选条件并将上一页的 `X-Next-Cursor` 响应头填入此参数。最后一页省略该响应头。 |

游标是用于定位的友链 ID，数值可随权重排序增大或减小。权重调整后可从首页重新拉取完整顺序。

以下命令会显示首页数据及响应头。

```sh
curl -i "https://links.furina.blog/api/v1/links?limit=20"
```

<span id="format"></span>

## 响应格式

列表接口返回可直接保存为 JSON 的 FFLink 数组，空页返回 `[]`。详情接口返回单个 FFLink 对象。

| 字段 | 含义 |
| --- | --- |
| `title`、`desc` | 必填，分别为站点名称和简介。 |
| `imgurl`、`siteurl` | 必填，分别为头像和站点的 HTTP 或 HTTPS 地址。 |
| `tags` | 可选，标签编码数组。提交申请时最多填写 10 个已登记的标签。 |

```json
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

参数或请求内容无效时返回 HTTP 400。错误响应包含 `status` 和 `detail`。
