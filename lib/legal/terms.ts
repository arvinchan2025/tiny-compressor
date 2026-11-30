import { LEGAL_LAST_UPDATED, SITE_NAME, SUPPORT_EMAIL } from './site';
import type { LegalDocument } from './types';

export const TERMS_DOCUMENT: LegalDocument = {
  title: 'Terms of Service',
  description:
    'The rules for using TinyCompressor and its browser-based image, PDF, and video tools.',
  updated: LEGAL_LAST_UPDATED,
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
      title: 'Acceptance of these terms',
      paragraphs: [
        `These Terms of Service ("Terms") are an agreement between you and ${SITE_NAME} ("we", "us", or "our") for your use of tinycompressor.com and the tools available on it (the "Service"). By accessing or using the Service, you agree to these Terms and to our Privacy Policy. If you do not agree, do not use the Service.`,
        'If you use the Service on behalf of an organization, you represent that you have authority to bind that organization to these Terms.',
      ],
    },
    {
      id: 'service',
      title: 'The Service',
      paragraphs: [
        'The Service provides free browser-based tools for compressing and converting images, optimizing PDFs, resizing images, and compressing videos. Processing runs on your device. We do not provide a file-hosting or backup service.',
        'The Service is available without an account. We may add, change, suspend, or discontinue features at any time. We do not guarantee that any particular tool, format, setting, or output will always be available.',
        'The Service is supported by advertising and analytics provided by third parties. Those services are described in our Privacy Policy.',
      ],
    },
    {
      id: 'your-files',
      title: 'Your files and responsibilities',
      paragraphs: [
        'You retain all rights you have in the files you process. We do not claim ownership of your files or outputs. Because processing happens in your browser, we do not receive or store your files.',
        'You represent and warrant that you have all rights and permissions needed to process each file and to use the resulting output. You are responsible for how you use the Service and the files you create with it.',
        'Compression and conversion can change file structure, metadata, quality, dimensions, or compatibility. Results vary by file and settings. Keep your originals and verify every output before relying on it. The Service is not a substitute for professional backup, archival, or file-recovery tools.',
      ],
      note:
        'The advanced video compressor downloads the FFmpeg.wasm runtime on first use. This can take time and data, and results depend on your device, browser, and network.',
    },
    {
      id: 'acceptable-use',
      title: 'Acceptable use',
      paragraphs: [
        'You may use the Service only for lawful purposes and in accordance with these Terms. You must not:',
      ],
      bullets: [
        'Process content that you do not have the right to use, or that infringes another person\'s intellectual property, privacy, or other rights.',
        'Process illegal content, including content that exploits or harms minors, malware, or material intended to facilitate fraud or other criminal activity.',
        'Attempt to gain unauthorized access to the Service, its infrastructure, or another user\'s device or data.',
        'Interfere with the operation of the Service, including by introducing malicious code, overloading the Service, or attempting to bypass technical limits or security controls.',
        'Use automated means to access the Service in a way that imposes an unreasonable load, except for ordinary search-engine indexing permitted by our robots.txt file.',
        'Resell, sublicense, or provide the Service as a standalone product to third parties without our written permission.',
        'Misrepresent your identity or affiliation, or use the Service in a way that suggests we endorse your product, content, or organization without authorization.',
      ],
    },
    {
      id: 'third-party-services',
      title: 'Third-party services and advertising',
      paragraphs: [
        'The Service uses third-party services, including Google Analytics and Google AdSense. These services may set cookies and process information as described in our Privacy Policy and their own privacy policies. We do not control their content, availability, or data practices.',
        'Ads displayed on the Service are selected and delivered by third parties. We do not endorse the products or services advertised, and we are not responsible for transactions between you and an advertiser. Links to third-party websites are provided for convenience; their terms and privacy policies apply.',
      ],
      links: [
        {
          label: 'Google Privacy Policy',
          href: 'https://policies.google.com/privacy',
        },
      ],
    },
    {
      id: 'intellectual-property',
      title: 'Intellectual property',
      paragraphs: [
        `The Service, including its design, text, graphics, logos, and software, is owned by us or our licensors and is protected by intellectual property laws. We grant you a limited, revocable, non-exclusive, non-transferable license to use the Service for its intended purpose in accordance with these Terms.`,
        'You may not copy, modify, distribute, sell, lease, reverse engineer, or create derivative works from the Service except as permitted by applicable law or with our written permission. You may not remove or alter proprietary notices.',
        'Your files and the outputs you create remain yours, subject to any rights held by third parties. These Terms do not transfer ownership of your files to us.',
      ],
    },
    {
      id: 'disclaimer',
      title: 'Disclaimer of warranties',
      paragraphs: [
        'The Service is provided "as is" and "as available" without warranties of any kind, whether express, implied, or statutory, to the maximum extent permitted by law. We disclaim warranties of merchantability, fitness for a particular purpose, non-infringement, accuracy, and uninterrupted or error-free operation.',
        'We do not warrant that compression will reduce file size, that a converted file will be compatible with your software or device, that output will be free of defects, or that the Service will be available at any particular time. You use the Service at your own risk.',
        'Some jurisdictions do not allow the exclusion of certain warranties, so some of the exclusions above may not apply to you. Nothing in these Terms limits rights that cannot be limited by law.',
      ],
    },
    {
      id: 'liability',
      title: 'Limitation of liability',
      paragraphs: [
        'To the maximum extent permitted by law, we will not be liable for indirect, incidental, special, consequential, exemplary, or punitive damages, or for loss of data, files, profits, revenue, goodwill, or business opportunities, arising out of or related to your use of or inability to use the Service.',
        'To the maximum extent permitted by law, our total aggregate liability for all claims arising out of or relating to the Service or these Terms will not exceed one hundred US dollars (USD 100).',
        'These limitations apply regardless of the legal theory and even if we have been advised of the possibility of such damages. Some jurisdictions do not allow certain limitations, so some of these limits may not apply to you. Nothing in these Terms excludes liability that cannot be excluded by law.',
      ],
    },
    {
      id: 'indemnity',
      title: 'Indemnity',
      paragraphs: [
        'To the extent permitted by law, you agree to defend, indemnify, and hold harmless TinyCompressor and its operators, contributors, and service providers from and against claims, damages, losses, liabilities, costs, and expenses (including reasonable legal fees) arising out of or related to: (a) your files or content; (b) your use of the Service; (c) your violation of these Terms; or (d) your violation of any law or third-party right.',
        'We will give you notice of a covered claim and may participate in its defense. You may not settle a claim in a way that admits fault by us or imposes obligations on us without our written consent.',
      ],
    },
    {
      id: 'changes',
      title: 'Changes to the Service and these Terms',
      paragraphs: [
        'We may modify these Terms from time to time. The "Last updated" date at the top of this page shows the current version. If a change is material, we will provide reasonable notice on the Site. Continued use of the Service after the effective date means you accept the revised Terms.',
        'We may also change, suspend, or discontinue all or part of the Service. We will not be liable to you or any third party for doing so, except as required by applicable law.',
      ],
    },
    {
      id: 'termination',
      title: 'Termination',
      paragraphs: [
        'You may stop using the Service at any time. We may suspend or terminate your access if we reasonably believe you have violated these Terms, created risk for the Service or others, or if required by law. Provisions that by their nature should survive termination, including intellectual property, disclaimers, limitation of liability, indemnity, and governing law, will survive.',
      ],
    },
    {
      id: 'governing-law',
      title: 'Governing law and disputes',
      paragraphs: [
        'These Terms are governed by the laws applicable at the operator\'s principal place of business, without regard to conflict-of-law rules. If you are a consumer, you also benefit from mandatory protections under the law of your country of residence, and nothing in these Terms limits those protections.',
        `Before starting formal legal proceedings, please contact us at ${SUPPORT_EMAIL} so we can try to resolve the issue informally. This does not prevent either party from seeking urgent relief or exercising rights that cannot be waived.`,
      ],
    },
  ],
  contactTitle: 'Questions about these Terms?',
  contactDescription:
    'Email us if you have a question about these Terms, the Service, or a concern about content or conduct on the Site.',
};
