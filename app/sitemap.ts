import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://licitapro.foxtisolutions.com.br", changeFrequency: "weekly", priority: 1 },
    { url: "https://licitapro.foxtisolutions.com.br/lp", changeFrequency: "weekly", priority: 0.9 },
    { url: "https://licitapro.foxtisolutions.com.br/documentacao", changeFrequency: "monthly", priority: 0.8 },
  ];
}
