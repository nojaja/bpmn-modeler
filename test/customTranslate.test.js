import customTranslate from '../src/js/custom-modeler/customTranslate';

describe('customTranslate', () => {
  test('translates a known label into Japanese', () => {
    expect(customTranslate('Add Lane above')).toBe('上部にレーン追加');
  });

  test('fills placeholders in a translated label', () => {
    expect(customTranslate('Append {type}', { type: 'Task' })).toBe('Taskを追加');
  });

  test('keeps an unknown label and unknown placeholders as they are', () => {
    expect(customTranslate('Unknown {name}')).toBe('Unknown {name}');
  });
});
