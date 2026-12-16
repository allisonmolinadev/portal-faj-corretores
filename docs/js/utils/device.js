/** Detecta família do sistema para o aviso de "adicionar à tela inicial". */
export function detectPlatform() {
  const ua = navigator.userAgent || "";
  const isIOS = /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/.test(ua);
  return { isIOS, isAndroid, isMobile: isIOS || isAndroid };
}

/** Portal foi aberto como app instalado? */
export function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches ||
         navigator.standalone === true;
}

/** Observa online/offline e chama callback com { online }. */
export function watchNetwork(cb) {
  const on = () => cb({ online: true });
  const off = () => cb({ online: false });
  window.addEventListener("online", on);
  window.addEventListener("offline", off);
  cb({ online: navigator.onLine });
  return () => {
    window.removeEventListener("online", on);
    window.removeEventListener("offline", off);
  };
}

/** Tema preferido do sistema. */
export function prefersDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

/** Observa mudança da preferência de tema do sistema. */
export function watchSystemTheme(cb) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const h = (e) => cb(e.matches ? "dark" : "light");
  mq.addEventListener("change", h);
  return () => mq.removeEventListener("change", h);
}
