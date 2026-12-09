import { PRIVACY_LAST_UPDATED, SITE_NAME, SUPPORT_EMAIL } from './site';
import type { LegalDocument } from './types';

export const PRIVACY_DOCUMENT: LegalDocument = {
  title: 'Privacy Policy',
  description:
    'A short explanation of how TinyCompressor handles files, cookies, analytics, and advertising.',
  updated: PRIVACY_LAST_UPDATED,
  summary: [
    {
      label: 'Your files',
      value: 'Processed on your device',
    },
    {
      label: 'Accounts',
      value: 'No sign-up required',
    },
    {
      label: 'Cost',
      value: 'Free, supported by ads',
    },
  ],
  sections: [
    {
      id: 'overview',
      title: 'The short version',
      paragraphs: [
        `${SITE_NAME} provides free browser-based tools for compressing and converting images, optimizing PDFs, and compressing videos. This policy explains the limited data involved when you use the Site.`,
        'We do not upload, store, or have access to the files you choose. Processing happens on your device. We do not require an account and do not sell your files or contact details.',
        'We use Google Analytics, Google AdSense, and PVUV.ai to understand usage and keep the tools free. The details and the choices available to you are below.',
      ],
    },
    {
      id: 'files',
      title: 'Your files stay on your device',
      paragraphs: [
        'Images, PDFs, and videos you select are read by your browser and processed in memory. They are not sent to us. Closing or refreshing the page clears the working data from the page.',
        'The advanced video compressor downloads the FFmpeg.wasm runtime on first use. That request downloads software, not your files. Your browser may cache the runtime.',
        'Results are created by your browser and saved wherever you choose. Keep your originals until you have checked the output. We cannot recover a file you close without downloading.',
        'We use HTTPS and client-side processing. No method of transmission or storage is completely secure, so avoid using highly sensitive files on a shared or untrusted device.',
      ],
      note:
        'We cannot see your file contents, names, or metadata. Browser extensions and your operating system may keep their own local caches, which we do not control.',
    },
    {
      id: 'cookies',
      title: 'Cookies and local storage',
      paragraphs: [
        'We use a small amount of first-party browser storage to remember your language and theme. PVUV.ai also uses first-party cookies and local storage for anonymous visitor and session statistics, including first-touch source attribution. Google Analytics and Google AdSense may also set cookies when their scripts run.',
      ],
      table: {
        headers: ['Name', 'Provider', 'Purpose', 'Typical lifetime'],
        rows: [
          [
            'NEXT_LOCALE',
            'TinyCompressor',
            'Remembers your language choice.',
            '1 year',
          ],
          [
            'tinycompressor-theme',
            'TinyCompressor (local storage)',
            'Remembers your light, dark, or system theme choice.',
            'Until you clear browser storage',
          ],
          [
            '_pv_id, _pv_sid, _pv_ft (cookies); _pv_id (local storage)',
            'PVUV.ai (first-party)',
            'Anonymous visitor and session statistics; first-touch source attribution.',
            'Cookies: up to 396 days; local storage: until cleared',
          ],
          [
            '_ga, _ga_*',
            'Google Analytics',
            'Distinguishes users and sessions for aggregate usage statistics.',
            'Up to 2 years (Google default)',
          ],
          [
            'FCCDCF, FCNEC',
            'Google consent platform',
            'Stores your consent choices and remembers whether a consent message has been shown.',
            'Google-defined',
          ],
          [
            'IDE, __gads, __gpi, and similar',
            'Google AdSense and partners',
            'Ad delivery, measurement, frequency capping, and fraud prevention.',
            'Set by Google; usually up to 13 months',
          ],
        ],
      },
      paragraphsAfterTable: [
        'Besides language and theme, PVUV.ai uses first-party storage for anonymous visitor and session statistics and first-touch attribution. We do not use local storage to store your files.',
        'You can block or delete these entries in your browser. Blocking the language or theme entries may reset those preferences. Blocking Google or PVUV.ai cookies may affect ads and analytics, but the file tools will still work.',
      ],
      links: [
        {
          label: 'Google Privacy Policy',
          href: 'https://policies.google.com/privacy',
        },
      ],
    },
    {
      id: 'analytics-advertising',
      title: 'Analytics and advertising',
      paragraphs: [
        'We use PVUV.ai for anonymous visitor and session statistics, including first-touch source attribution. It uses the first-party cookies and local storage listed above.',
        'Google Analytics 4 records page views, interactions, approximate location derived from your IP address, device and browser information, language, and the referring page. Our tag requests IP anonymization and disables ad-personalization signals; Google Signals is enabled for aggregate reporting. We use this information to improve the Site and the tools.',
        'Google AdSense and its partners may use cookies to serve ads based on your prior visits to this Site or other websites, to measure ad performance, to limit how often you see an ad, and to prevent fraud. Our tag disables ad-personalization signals, so ads may be non-personalized or contextual. We do not receive your name, email address, or payment details from Google.',
        'Third-party vendors, including Google, use cookies to serve ads based on a user\'s prior visits to this website or other websites. Google\'s use of advertising cookies enables it and its partners to serve ads based on visits to this Site and/or other sites on the Internet. You may opt out of personalized advertising by visiting Google Ads Settings or www.aboutads.info. Opting out does not mean you will stop seeing ads; ads may be less relevant.',
        'If you are in the European Economic Area, the United Kingdom, or Switzerland, we use a Google-certified consent management platform to request consent before non-essential cookies are used where consent is required. Our Google tags also use Consent Mode: advertising and analytics storage are denied by default in those regions until you make a choice. In other regions, ad and analytics storage may be enabled by default, while ad personalization remains disabled by our tag configuration.',
        'You can review or change your choices at any time using Cookie settings on this Site. If you do not see a consent message, you can still use your browser controls and Google Ad Settings.',
      ],
      links: [
        {
          label: 'Google Ads Settings',
          href: 'https://adssettings.google.com/',
        },
        {
          label: 'About Ads opt-out',
          href: 'https://www.aboutads.info/choices/',
        },
        {
          label: 'Google Analytics opt-out',
          href: 'https://tools.google.com/dlpage/gaoptout',
        },
      ],
    },
    {
      id: 'sharing-retention',
      title: 'Sharing, retention, and security',
      paragraphs: [
        'We do not sell your files or contact details. We share limited information with Google for analytics, ads, and consent management; with PVUV.ai for anonymous visitor and session statistics and first-touch attribution; with hosting, content delivery, and security providers that deliver the Site and process standard request logs; with our email provider when you contact support; and with authorities when required by law or necessary to protect rights and safety. Google may process information outside your country using the safeguards described in its privacy policy.',
      ],
      bullets: [
        'Files: not retained by us. Working data stays in your browser and is cleared when you close or refresh the page.',
        'Analytics: Google Analytics data is retained according to our property setting, up to 14 months. PVUV.ai first-party cookies are retained for up to 396 days, and its local storage entry remains until you clear browser storage. Advertising data is controlled by Google.',
        'Support emails and technical logs: kept only as long as needed to respond, keep reasonable records, investigate abuse, or comply with law.',
      ],
    },
    {
      id: 'rights',
      title: 'Your rights and choices',
      paragraphs: [
        'Depending on where you live, you may have the right to access, correct, delete, restrict, or object to the processing of your personal information, to request a portable copy, to withdraw consent, and to complain to your local data protection authority.',
        `To make a privacy request, email ${SUPPORT_EMAIL}. We may need to verify your request and will respond within the time required by applicable law, usually within 30 days.`,
        'If you are a California resident, you may have rights to know, delete, correct, and opt out of the sale or sharing of personal information. We do not sell your files or contact details for money. To opt out of cross-context behavioral advertising, use Cookie settings and Google Ad Settings.',
        'The Site is not directed to children under 13, or under 16 in the EEA and the UK. We do not knowingly collect personal information from children. Contact us if you believe a child has provided information and we will take appropriate steps to delete it.',
      ],
    },
    {
      id: 'changes',
      title: 'Changes to this policy',
      paragraphs: [
        'We may update this policy when the Site, our providers, or the law changes. The date at the top of this page shows the latest version. If a change is material, we will provide a prominent notice or ask for consent again where required. Continued use of the Site after an update means you accept the revised policy.',
      ],
    },
  ],
  contactTitle: 'Questions about privacy?',
  contactDescription:
    'Email us if you have a privacy question or want to exercise a data protection right. Please include enough detail for us to understand your request; do not send identity documents unless we ask for them.',
  showCookieSettings: true,
};
