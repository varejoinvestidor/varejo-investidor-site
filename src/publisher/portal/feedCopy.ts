const labels: Record<string, readonly [string, string, string, string]> = {
  pt: ["Artigos", "Artigos e vídeos", "Vídeo longo", "Vídeo curto"],
  en: ["Articles", "Articles and videos", "Long video", "Short video"],
  es: ["Artículos", "Artículos y vídeos", "Vídeo largo", "Vídeo corto"],
  fr: ["Articles", "Articles et vidéos", "Vidéo longue", "Vidéo courte"],
  de: ["Artikel", "Artikel und Videos", "Langes Video", "Kurzes Video"],
  it: ["Articoli", "Articoli e video", "Video lungo", "Video breve"],
  ar: ["مقالات", "مقالات وفيديوهات", "فيديو طويل", "فيديو قصير"],
  fa: ["مقاله‌ها", "مقاله‌ها و ویدیوها", "ویدیوی بلند", "ویدیوی کوتاه"],
  hi: ["लेख", "लेख और वीडियो", "लंबा वीडियो", "छोटा वीडियो"],
  ur: ["مضامین", "مضامین اور ویڈیوز", "طویل ویڈیو", "مختصر ویڈیو"],
  bn: ["নিবন্ধ", "নিবন্ধ ও ভিডিও", "দীর্ঘ ভিডিও", "ছোট ভিডিও"],
  tr: ["Makaleler", "Makaleler ve videolar", "Uzun video", "Kısa video"],
  ru: ["Статьи", "Статьи и видео", "Длинное видео", "Короткое видео"],
  id: ["Artikel", "Artikel dan video", "Video panjang", "Video pendek"],
  vi: ["Bài viết", "Bài viết và video", "Video dài", "Video ngắn"],
  th: ["บทความ", "บทความและวิดีโอ", "วิดีโอยาว", "วิดีโอสั้น"],
  tl: ["Mga artikulo", "Mga artikulo at video", "Mahabang video", "Maikling video"],
  zh: ["文章", "文章与视频", "长视频", "短视频"],
  ja: ["記事", "記事と動画", "長尺動画", "短尺動画"],
  ko: ["기사", "기사와 동영상", "긴 동영상", "짧은 동영상"],
  pl: ["Artykuły", "Artykuły i filmy", "Długi film", "Krótki film"],
  he: ["מאמרים", "מאמרים וסרטונים", "סרטון ארוך", "סרטון קצר"],
  uk: ["Статті", "Статті та відео", "Довге відео", "Коротке відео"],
  ms: ["Artikel", "Artikel dan video", "Video panjang", "Video pendek"],
};
export function portalFeedCopy(language: string) {
  const [articles, articlesAndVideos, longVideo, shortVideo] = labels[language] ?? labels.en;
  return { articles, articlesAndVideos, longVideo, shortVideo };
}
