import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import ServiceWorkerCleanup from '@/components/service-worker-cleanup'
import FloatingAiAssistant from '@/components/floating-ai-assistant'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'v0 App',
  description: 'Created with v0',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <meta httpEquiv="Cache-Control" content="no-cache, no-store, must-revalidate" />
        <meta httpEquiv="Pragma" content="no-cache" />
        <meta httpEquiv="Expires" content="0" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Service Worker registration with update handling
              (function() {
                if ('serviceWorker' in navigator) {
                  navigator.serviceWorker.register('/service-worker.js').then(reg => {
                    console.log('SW registered:', reg.scope);

                    // detect updates
                    reg.addEventListener('updatefound', () => {
                      const newWorker = reg.installing;
                      newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed') {
                          // new content installed — reload to use it
                          if (navigator.serviceWorker.controller) {
                            console.log('New SW installed, reloading page...');
                            window.location.reload();
                          }
                        }
                      });
                    });
                  }).catch(err => {
                    console.log('SW registration failed:', err);
                  });
                }

                // Dev-only: unregister all SWs during development
                if (process.env.NODE_ENV === 'development' && 'serviceWorker' in navigator) {
                  navigator.serviceWorker.getRegistrations().then(regs => {
                    if (regs.length > 0) {
                      console.log('Dev mode: unregistering', regs.length, 'service workers');
                      regs.forEach(r => r.unregister());
                    }
                  });
                }
              })();
            `,
          }}
        />
      </head>
      <body className={`font-sans antialiased`}>
        <ServiceWorkerCleanup />
        {children}
        <FloatingAiAssistant />
        <Analytics />
      </body>
    </html>
  )
}
