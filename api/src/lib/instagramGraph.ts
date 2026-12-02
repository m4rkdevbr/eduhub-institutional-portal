export interface InstagramPostCache {
  id: string;
  caption: string;
  mediaUrl: string;
  permalink: string;
}

interface GraphMediaItem {
  id: string;
  caption?: string;
  media_type?: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
}

interface GraphMediaResponse {
  data?: GraphMediaItem[];
  error?: { message: string };
}

export async function buscarPostsInstagramGraph(limite = 12): Promise<InstagramPostCache[]> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();
  const accountId = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID?.trim();

  if (!token || !accountId) {
    throw new Error('Configure INSTAGRAM_ACCESS_TOKEN e INSTAGRAM_BUSINESS_ACCOUNT_ID no .env da API');
  }

  const url = new URL(`https://graph.facebook.com/v21.0/${accountId}/media`);
  url.searchParams.set(
    'fields',
    'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp'
  );
  url.searchParams.set('limit', String(Math.min(limite, 25)));
  url.searchParams.set('access_token', token);

  const res = await fetch(url.toString());
  const json = (await res.json()) as GraphMediaResponse;

  if (!res.ok || json.error) {
    throw new Error(json.error?.message ?? `Graph API HTTP ${res.status}`);
  }

  const posts: InstagramPostCache[] = [];

  for (const item of json.data ?? []) {
    const mediaUrl =
      item.media_type === 'VIDEO'
        ? item.thumbnail_url ?? item.media_url
        : item.media_url ?? item.thumbnail_url;

    if (!item.id || !mediaUrl || !item.permalink) continue;

    posts.push({
      id: item.id,
      caption: item.caption ?? '',
      mediaUrl,
      permalink: item.permalink,
    });
  }

  return posts;
}

export async function sincronizarCacheInstagram(posts: InstagramPostCache[]) {
  const { prisma } = await import('../lib/prisma.js');

  for (const post of posts) {
    await prisma.tabelaMidiaSocialCache.upsert({
      where: { plataforma_idExterno: { plataforma: 'instagram', idExterno: post.id } },
      create: { plataforma: 'instagram', idExterno: post.id, payloadJson: post as object },
      update: { payloadJson: post as object, dataAtualizacao: new Date() },
    });
  }

  // Remove posts que saíram do feed sincronizado (evita cache eterno)
  const idsAtivos = posts.map((p) => p.id);
  if (idsAtivos.length > 0) {
    await prisma.tabelaMidiaSocialCache.deleteMany({
      where: {
        plataforma: 'instagram',
        idExterno: { notIn: idsAtivos },
      },
    });
  }

  return posts.length;
}
