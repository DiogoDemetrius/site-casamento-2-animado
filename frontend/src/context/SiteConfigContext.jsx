import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { PublicApi } from '../api/client.js';

const SiteConfigContext = createContext(null);

const COLOR_VARS = {
  fundo: '--c-bg',
  superficie: '--c-surface',
  texto: '--c-ink',
  textoSuave: '--c-muted',
  primaria: '--c-primary',
  sobrePrimaria: '--c-on-primary',
  acento: '--c-accent',
  linha: '--c-line',
};

/** Aplica cores e fontes do casal como variáveis CSS e carrega as fontes do Google Fonts. */
function applyTheme({ tema, seo }) {
  const root = document.documentElement;
  for (const [key, cssVar] of Object.entries(COLOR_VARS)) {
    if (tema.cores[key]) root.style.setProperty(cssVar, tema.cores[key]);
  }
  root.style.setProperty('--f-title', `"${tema.fontes.titulos}", Georgia, serif`);
  root.style.setProperty('--f-body', `"${tema.fontes.texto}", system-ui, sans-serif`);
  root.style.setProperty('--f-accent', `"${tema.fontes.destaque}", Georgia, serif`);

  if (tema.fontes.googleFontsUrl && !document.getElementById('site-fonts')) {
    const link = document.createElement('link');
    link.id = 'site-fonts';
    link.rel = 'stylesheet';
    link.href = tema.fontes.googleFontsUrl;
    document.head.appendChild(link);
  }

  document.title = seo.titulo;
  document.querySelector('meta[name="description"]')?.setAttribute('content', seo.descricao);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tema.cores.primaria);
}

export function SiteConfigProvider({ children }) {
  const [state, setState] = useState({ config: null, loading: true, error: null });

  useEffect(() => {
    let active = true;
    PublicApi.getConfig()
      .then((config) => {
        if (!active) return;
        applyTheme(config);
        setState({ config, loading: false, error: null });
      })
      .catch((error) => active && setState({ config: null, loading: false, error }));
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => state, [state]);
  return <SiteConfigContext.Provider value={value}>{children}</SiteConfigContext.Provider>;
}

export function useSiteConfig() {
  const context = useContext(SiteConfigContext);
  if (!context) throw new Error('useSiteConfig precisa estar dentro de SiteConfigProvider');
  return context;
}
