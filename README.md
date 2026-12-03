# FufuDocs

Furinafans 项目文档中心，使用 Astro 和 Starlight 构建。现有文档为 [FufuLinks FFLink API](https://docs.furinafans.com/fufulinks)。

## 本地开发

建议使用 Node.js 24。安装依赖后，可在后台启动 Astro。

```sh
npm ci
npm run dev -- --background
```

使用 `npm run astro -- dev status` 查看状态，`npm run astro -- dev logs` 查看日志，`npm run astro -- dev stop` 停止服务。

## 新增项目文档

1. 选一个唯一的小写项目名，在 `src/content/docs/<项目名>/` 下放置文档。该目录的 `index.md` 对应 `/<项目名>/`。
2. 将 OpenAPI、Schema 和其他公开下载文件放到 `public/<项目名>/`，保留这些文件之间的相对路径。在文档中使用带项目名的站内链接。
3. 在 `astro.config.mjs` 的 `sidebar` 中为该项目添加一个 `autogenerate.directory`，再到 `src/content/docs/index.md` 添加入口。侧栏和上一页、下一页链接以项目目录为边界，站点搜索覆盖所有公开文档。

## Cloudflare Pages

生产分支选 `main`。使用 `npm run build` 生成静态输出，构建输出目录为 `dist`，构建环境使用 Node.js 24。站点域名为 `docs.furinafans.com`。

FufuLinks 的迁移文档与接口契约采用 [MIT 协议](LICENSE)。
