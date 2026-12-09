/* OBI — banner publicitario inferior (único).
   El espacio ya está reservado en la interfaz (50 px) para que nunca tape controles.
   - Web (Netlify): pega tu ID de Google AdSense en ADSENSE_CLIENT y ADSENSE_SLOT.
   - App Android/iOS (Capacitor): instala @capacitor-community/admob y pon tu ID en ADMOB_BANNER.
   Mientras no configures nada, se muestra un marcador de posición discreto. */
window.OBI_ADS = (() => {
  const ADSENSE_CLIENT = ''; // ej: 'ca-pub-1234567890123456'
  const ADSENSE_SLOT = '';   // ej: '1234567890'
  const ADMOB_BANNER = { android: '', ios: '' }; // ej: 'ca-app-pub-xxx/yyy'
  const ADMOB_TESTING = true; // ¡cámbialo a false al publicar!

  async function initNative() {
    const AdMob = window.Capacitor?.Plugins?.AdMob;
    if (!AdMob) return false;
    const platform = window.Capacitor.getPlatform();
    const adId = ADMOB_BANNER[platform];
    if (!adId) return false;
    await AdMob.initialize({ initializeForTesting: ADMOB_TESTING });
    await AdMob.showBanner({ adId, adSize: 'BANNER', position: 'BOTTOM_CENTER', margin: 0, isTesting: ADMOB_TESTING });
    document.getElementById('ad-banner').classList.add('native');
    return true;
  }

  function initWeb() {
    if (!ADSENSE_CLIENT || !ADSENSE_SLOT) return false;
    const slot = document.querySelector('#ad-banner .ad-slot');
    slot.innerHTML = `<ins class="adsbygoogle" style="display:inline-block;width:320px;height:50px" data-ad-client="${ADSENSE_CLIENT}" data-ad-slot="${ADSENSE_SLOT}"></ins>`;
    const s = document.createElement('script');
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
    document.head.appendChild(s);
    (window.adsbygoogle = window.adsbygoogle || []).push({});
    return true;
  }

  async function init() {
    try {
      if (window.Capacitor?.isNativePlatform?.()) { if (await initNative()) return; }
      else if (navigator.onLine) initWeb();
    } catch (e) { /* si el anuncio falla, se queda el marcador */ }
  }
  return { init };
})();
