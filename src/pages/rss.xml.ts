import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import type { APIRoute } from "astro";
import { SITE } from "../lib/config";
import { filterPublished, postPath } from "../lib/utils";

export const GET: APIRoute = async (context) => {
  const all = await getCollection("posts");
  const published = filterPublished(all);

  return rss({
    title: SITE.name,
    description: SITE.description,
    site: context.site ?? SITE.url,
    items: published.map((post) => ({
      title: post.data.title,
      pubDate: post.data.publishDate,
      description: post.data.description,
      link: postPath(post.slug),
      categories: [post.data.category, ...post.data.tags],
    })),
    customData: `<language>${SITE.lang}</language>`,
    trailingSlash: true,
  });
};
