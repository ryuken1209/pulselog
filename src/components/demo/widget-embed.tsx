'use client';

import { useEffect } from 'react';

interface WidgetEmbedProps {
  publicKey: string;
  position?: 'bottom-right' | 'bottom-left';
}

export function WidgetEmbed({
  publicKey,
  position = 'bottom-right',
}: WidgetEmbedProps) {
  useEffect(() => {
    const existingHost = document.getElementById('pulselog-widget-host');
    if (existingHost) {
      existingHost.remove();
    }

    const script = document.createElement('script');
    script.src = `/widget.js?v=${encodeURIComponent(publicKey)}-${position}`;
    script.async = true;
    script.setAttribute('data-key', publicKey);
    script.setAttribute('data-position', position);
    document.body.appendChild(script);

    return () => {
      script.remove();
      const host = document.getElementById('pulselog-widget-host');
      if (host) {
        host.remove();
      }
    };
  }, [publicKey, position]);

  return null;
}
