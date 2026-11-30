import { SITE_NAME, SUPPORT_EMAIL, TERMS_LAST_UPDATED } from './site';
import type { LegalDocument } from './types';

export const TERMS_DOCUMENT: LegalDocument = {
  title: 'Terms of Service',
  description:
    'The short rules for using TinyCompressor and its free browser-based tools.',
  updated: TERMS_LAST_UPDATED,
  summary: [
    {
      label: 'Cost',
      value: 'Free to use',
    },
    {
      label: 'Your files',
      value: 'You keep ownership',
    },
    {
      label: 'Availability',
      value: 'May change or stop',
    },
  ],
  sections: [
    {
      id: 'acceptance',
      title: 'Acceptance',
      paragraphs: [
        `These Terms are an agreement between you and ${SITE_NAME} for your use of tinycompressor.com and its tools (the "Service"). By using the Service, you agree to these Terms and our Privacy Policy. If you do not agree, do not use the Service.`,
        'If you use the Service for an organization, you represent that you have authority to bind that organization to these Terms.',
      ],
    },
    {
      id: 'service',
      title: 'The Service',
      paragraphs: [
        'The Service provides free browser-based tools for compressing and converting images, optimizing PDFs, resizing images, and compressing videos. Processing runs on your device. We do not provide an account or a file-hosting or backup service.',
        'The Service is supported by advertising and analytics. We may add, change, suspend, or discontinue features at any time, and we do not guarantee that a particular tool, format, setting, or output will always be available.',
        'The Service, including its design, text, graphics, logos, and software, is owned by us or our licensors. We grant you a limited, revocable, non-exclusive, non-transferable license to use the Service for its intended purpose. You may not copy, modify, distribute, sell, reverse engineer, or remove proprietary notices except as permitted by law or with our written permission.',
      ],
    },
    {
      id: 'your-files',
      title: 'Your files',
      paragraphs: [
        'You retain all rights you have in the files you process. We do not claim ownership of your files or outputs. Because processing happens in your browser, we do not receive or store your files.',
        'You represent that you have the rights and permissions needed to process each file and use the resulting output. Compression and conversion can change quality, metadata, dimensions, or compatibility, so keep your originals and verify every output before relying on it.',
        'The advanced video compressor downloads the FFmpeg.wasm runtime on first use. Results depend on your device, browser, and network.',
      ],
    },
    {
      id: 'acceptable-use',
      title: 'Acceptable use',
      paragraphs: [
        'You may use the Service only for lawful purposes and in accordance with these Terms. You must not:',
      ],
      bullets: [
        'Process content that you do not have the right to use, or that infringes another person\'s intellectual property, privacy, or other rights.',
        'Process illegal content, including content that exploits or harms minors, malware, or material used to facilitate fraud or other crime.',
        'Attempt to gain unauthorized access to the Service or its infrastructure, or interfere with its operation, overload it, or bypass technical limits or security controls.',
        'Use automated access in a way that imposes an unreasonable load, except for ordinary search-engine indexing permitted by our robots.txt file.',
        'Resell or provide the Service as a standalone product without our written permission, or falsely suggest that we endorse your product, content, or organization.',
      ],
    },
    {
      id: 'third-party',
      title: 'Third-party services and ads',
      paragraphs: [
        'The Service uses Google Analytics and Google AdSense. These services may set cookies and process information as described in our Privacy Policy and their own policies. We do not control their content, availability, or data practices.',
        'Ads are selected and delivered by third parties. We do not endorse the advertised products or services and are not responsible for transactions between you and an advertiser. Links to third-party websites are provided for convenience; their terms and privacy policies apply.',
      ],
      links: [
        {
          label: 'Google Privacy Policy',
          href: 'https://policies.google.com/privacy',
        },
      ],
    },
    {
      id: 'liability',
      title: 'Disclaimers and liability',
      paragraphs: [
        'The Service is provided "as is" and "as available" without warranties of any kind, to the maximum extent permitted by law. We do not warrant that compression will reduce file size, that output will be compatible with your software or device, or that the Service will be uninterrupted or error-free. You use the Service at your own risk.',
        'To the maximum extent permitted by law, we are not liable for indirect, incidental, special, consequential, exemplary, or punitive damages, or for loss of data, files, profits, revenue, goodwill, or business opportunities. Our total aggregate liability for claims relating to the Service will not exceed one hundred US dollars (USD 100). Nothing in these Terms limits rights or liability that cannot be limited by law.',
        'To the extent permitted by law, you agree to defend, indemnify, and hold harmless TinyCompressor and its operators, contributors, and service providers from claims, losses, and reasonable legal costs arising from your files, your use of the Service, or your violation of these Terms or another person\'s rights.',
      ],
    },
    {
      id: 'changes-termination-law',
      title: 'Changes, termination, and governing law',
      paragraphs: [
        'We may update these Terms from time to time. The date at the top of this page shows the current version. If a change is material, we will provide reasonable notice on the Site. Continued use after the effective date means you accept the revised Terms. We may also change, suspend, or discontinue all or part of the Service.',
        'You may stop using the Service at any time. We may suspend or terminate access if we reasonably believe you violated these Terms, created risk for the Service or others, or if required by law. Provisions that by their nature should survive termination will survive.',
        'These Terms are governed by the laws applicable at the operator\'s principal place of business, without regard to conflict-of-law rules. If you are a consumer, you keep the benefit of mandatory protections under the law of your country of residence. Before starting formal proceedings, please contact us so we can try to resolve the issue.',
      ],
    },
  ],
  contactTitle: 'Questions about these Terms?',
  contactDescription:
    'Email us if you have a question about these Terms, the Service, or a concern about content or conduct on the Site.',
};
