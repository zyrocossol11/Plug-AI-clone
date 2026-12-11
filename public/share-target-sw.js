const SHARE_CACHE = 'plug-ai-share-v1';
const SHARE_IMAGE_KEY = '/_shared/image';

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'POST' || url.pathname !== '/share-target') {
    return;
  }

  event.respondWith(
    (async () => {
      try {
        const formData = await event.request.formData();
        const title = String(formData.get('title') || '').trim();
        const text = String(formData.get('text') || '').trim();
        const sharedUrl = String(formData.get('url') || '').trim();
        const file = formData.get('screenshot');

        const cache = await caches.open(SHARE_CACHE);
        if (
          file &&
          typeof file === 'object' &&
          'type' in file &&
          String(file.type).startsWith('image/')
        ) {
          await cache.put(
            SHARE_IMAGE_KEY,
            new Response(file, {
              headers: { 'Content-Type': file.type || 'image/png' },
            }),
          );
        } else {
          await cache.delete(SHARE_IMAGE_KEY);
        }

        const params = new URLSearchParams({ shared: '1' });
        if (title) params.set('title', title);
        if (text) params.set('text', text);
        if (sharedUrl) params.set('url', sharedUrl);

        return Response.redirect(`/?${params.toString()}`, 303);
      } catch {
        return Response.redirect('/', 303);
      }
    })(),
  );
});
