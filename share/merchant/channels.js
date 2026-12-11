function merchantShareTarget(channel, title, link) {
  if (channel === 'facebook') {
    const target = new URL('https://www.facebook.com/sharer/sharer.php');
    target.searchParams.set('u', link);
    return target.href;
  }
  const target = new URL(channel === 'whatsapp' ? 'https://wa.me/' : 'https://t.me/share/url');
  if (channel === 'telegram') target.searchParams.set('url', link);
  target.searchParams.set('text', channel === 'whatsapp' ? `${title}\n${link}` : title);
  return target.href;
}
