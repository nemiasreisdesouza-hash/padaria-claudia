/**
 * Descobre o endereço público do site (para SEO e prévia no WhatsApp):
 * SITE_URL > Netlify (URL) > Vercel > loja.siteUrl. Sempre termina em "/".
 */
export function resolverSiteUrl(loja, env = process.env) {
  const bruto =
    env.SITE_URL ||
    env.URL ||
    (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
    loja.siteUrl ||
    '';
  if (!bruto) return '';
  return bruto.endsWith('/') ? bruto : `${bruto}/`;
}
