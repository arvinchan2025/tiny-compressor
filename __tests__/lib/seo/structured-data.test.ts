import {
  faqStructuredData,
  howToStructuredData,
  softwareApplicationStructuredData,
  webPageStructuredData,
} from '@/lib/seo/structured-data';

const meta = {
  name: 'PNG Compressor',
  description: 'Compress PNG images locally in the browser.',
  path: '/compressor/compress-png',
  locale: 'en' as const,
  features: ['PNG'],
};

function parse(script: string): Record<string, unknown> {
  return JSON.parse(script) as Record<string, unknown>;
}

describe('structured data', () => {
  it('marks tool pages as free browser applications', () => {
    const data = parse(softwareApplicationStructuredData(meta).script);
    expect(data['@type']).toEqual([
      'SoftwareApplication',
      'WebApplication',
    ]);
    expect(data['operatingSystem']).toBe('Any');
    expect(data['isAccessibleForFree']).toBe(true);
    expect(data['applicationSubCategory']).toBe(
      'File Compression and Conversion'
    );
    expect(data['offers']).toMatchObject({
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    });
  });

  it('includes the page language and links to the web application', () => {
    const data = parse(webPageStructuredData(meta).script);
    expect(data['@type']).toBe('WebPage');
    expect(data['inLanguage']).toBe('en');
    expect(data['mainEntity']).toMatchObject({
      '@id': expect.stringContaining('#softwareapplication'),
    });
  });

  it('renders visible how-to steps with positions', () => {
    const data = parse(
      howToStructuredData(
        'How to compress a PNG',
        [
          { name: 'Add a file', text: 'Drop a PNG.' },
          { name: 'Download', text: 'Save the result.' },
        ],
        'https://example.com/compressor/compress-png'
      ).script
    );
    expect(data['@type']).toBe('HowTo');
    expect(data['name']).toBe('How to compress a PNG');
    expect(data['step']).toEqual([
      {
        '@type': 'HowToStep',
        position: 1,
        name: 'Add a file',
        text: 'Drop a PNG.',
      },
      {
        '@type': 'HowToStep',
        position: 2,
        name: 'Download',
        text: 'Save the result.',
      },
    ]);
  });

  it('keeps FAQ questions and answers aligned', () => {
    const data = parse(
      faqStructuredData([{ question: 'Safe?', answer: 'Yes.' }], 'https://example.com/')
        .script
    );
    expect(data['mainEntity']).toEqual([
      {
        '@type': 'Question',
        name: 'Safe?',
        acceptedAnswer: { '@type': 'Answer', text: 'Yes.' },
      },
    ]);
  });
});
