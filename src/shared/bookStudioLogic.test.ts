import test from 'node:test';
import assert from 'node:assert/strict';
import {
  adaptSlideNarrativeForLevel,
  buildDeterministicBookStudio,
  classifyImageCategory,
  computeQuizSummary,
  isAcceptableImageAsset,
  isAcceptableMediaLicense,
  normalizeBookSlug,
  stripHtmlTags,
} from './bookStudioLogic';

test('normalizeBookSlug creates clean URL-safe slugs without diacritics', () => {
  assert.equal(normalizeBookSlug('Bhagavad Gītā'), 'bhagavad-gita');
  assert.equal(normalizeBookSlug('Beyond Good & Evil!'), 'beyond-good-and-evil');
  assert.equal(normalizeBookSlug('Relativity: The Special and General Theory'), 'relativity-the-special-and-general-theory');
});

test('stripHtmlTags removes HTML tags and decodes common entities', () => {
  const cleaned = stripHtmlTags('<p>Friedrich <b>Nietzsche</b> &amp; Arthur &quot;Philosophy&quot;</p>');
  assert.equal(cleaned, 'Friedrich Nietzsche & Arthur "Philosophy"');
});

test('classifyImageCategory detects portraits, manuscripts, book covers, places, and artworks', () => {
  assert.equal(classifyImageCategory('Manuscript folio 12 from Basel', 'Handwritten draft', 'thinker'), 'manuscript');
  assert.equal(classifyImageCategory('Friedrich Nietzsche mit seiner Unterschrift', 'Signature on card', 'thinker'), 'manuscript');
  assert.equal(classifyImageCategory('First edition title page', 'Original 1886 book cover', 'book'), 'book_cover');
  assert.equal(classifyImageCategory('Sils Maria Nietzsche House', 'Historical museum building', 'thinker'), 'place');
  assert.equal(classifyImageCategory('Raphael School of Athens fresco', 'Vatican painting', 'concept'), 'diagram_artwork');
  assert.equal(classifyImageCategory('Nietzsche photograph 1882', 'Portrait taken in Basel', 'thinker'), 'portrait');
});

test('isAcceptableImageAsset rejects SVGs, audio/video files, icons, and private URLs while allowing public photos', () => {
  assert.equal(isAcceptableImageAsset('https://upload.wikimedia.org/wikipedia/commons/a/ab/Nietzsche1882.jpg', 'image/jpeg'), true);
  assert.equal(isAcceptableImageAsset('https://upload.wikimedia.org/wikipedia/commons/a/ab/Commons-logo.svg', 'image/svg+xml'), false);
  assert.equal(isAcceptableImageAsset('https://upload.wikimedia.org/wikipedia/commons/a/ab/De-jenseits.ogg', 'audio/ogg'), false);
  assert.equal(isAcceptableImageAsset('https://upload.wikimedia.org/wikipedia/commons/a/ab/Spoken_article.oga', 'application/ogg'), false);
  assert.equal(isAcceptableImageAsset('http://127.0.0.1/secret.jpg', 'image/jpeg'), false);
  assert.equal(isAcceptableImageAsset('javascript:alert(1)', 'image/jpeg'), false);
});

test('isAcceptableMediaLicense rejects strict All Rights Reserved assets', () => {
  assert.equal(isAcceptableMediaLicense('Public domain'), true);
  assert.equal(isAcceptableMediaLicense('CC BY-SA 4.0'), true);
  assert.equal(isAcceptableMediaLicense('All Rights Reserved - Getty'), false);
});

test('buildDeterministicBookStudio generates 3 structured chapters with interactive diagrams and quizzes', () => {
  const studio = buildDeterministicBookStudio({
    title: 'Critique of Pure Reason',
    author: 'Immanuel Kant',
    authorSlug: 'immanuel-kant',
    publicationYear: '1781',
    subjects: ['Epistemology', 'Metaphysics'],
  });
  assert.equal(studio.slug, 'critique-of-pure-reason');
  assert.equal(studio.chapters.length, 3);
  assert.ok(studio.chapters[0].slides.length >= 4);
  assert.ok(studio.chapters[0].diagram.nodes.length >= 4);
  assert.equal(studio.externalResources.length, 3);
  const adapted = adaptSlideNarrativeForLevel(studio.chapters[0].slides[1], 'Advanced');
  assert.ok(adapted.body.includes('Primary Claim:'));
});

test('computeQuizSummary counts answered and correct items accurately', () => {
  const quizzes = [
    { id: 'q1', prompt: 'P1', options: ['A', 'B'], correctIndex: 0, explanation: 'E1' },
    { id: 'q2', prompt: 'P2', options: ['A', 'B'], correctIndex: 1, explanation: 'E2' },
  ];
  const summary = computeQuizSummary(quizzes, { q1: 0, q2: 0 });
  assert.deepEqual(summary, { answered: 2, correct: 1, total: 2 });
});
