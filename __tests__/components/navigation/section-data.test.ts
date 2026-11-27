import {
  toBestPractices,
  toFaqs,
  toSteps,
  toTechniques,
} from '@/components/navigation/section-data';

describe('navigation section data', () => {
  it('maps technique records with emoji fallback', () => {
    expect(
      toTechniques([
        { icon: '🧠', title: 'Smart', description: 'Auto' },
        { title: 'No icon' },
      ])
    ).toEqual([
      { icon: '🧠', title: 'Smart', description: 'Auto' },
      { icon: '✨', title: 'No icon', description: '' },
    ]);
  });

  it('maps steps and FAQs', () => {
    expect(toSteps([{ step: '01', title: 'Upload', description: 'Drop' }])).toEqual([
      { step: '01', title: 'Upload', description: 'Drop' },
    ]);
    expect(
      toFaqs([{ question: 'Safe?', answer: 'Yes' }])
    ).toEqual([{ question: 'Safe?', answer: 'Yes' }]);
  });

  it('keeps only string tips and valid categories', () => {
    const value = [
      { category: 'Images', tips: ['Use PNG', 1, null] },
      { tips: ['orphan'] },
      null,
      'invalid',
    ];
    expect(toBestPractices(value)).toEqual([
      { category: 'Images', tips: ['Use PNG'] },
    ]);
  });

  it('returns empty arrays for missing or malformed data', () => {
    expect(toBestPractices(undefined)).toEqual([]);
    expect(toBestPractices({})).toEqual([]);
  });
});
