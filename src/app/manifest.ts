import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: 'جمعية صناع الحياة - المحلة الكبرى',
        short_name: 'صناع الحياة',
        description: "جمعية صناع الحياة الخيرية - المحلة الكبرى. نعمل على دعم الأسر الأكثر احتياجًا من خلال مشاريع السكن والمياه والحملات الموسمية والتطوع المجتمعي.",
        start_url: '/',
        scope: '/',
        display: 'standalone',
        lang: 'ar',
        dir: 'rtl',
        background_color: '#ffffff',
        theme_color: '#11395f',
        icons: [
            { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
    }
}