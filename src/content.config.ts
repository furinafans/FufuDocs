import { defineCollection } from 'astro:content';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';

export const collections = {
	docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
	// 站点共用的界面文案，与各项目的文档内容独立维护。
	i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
};
