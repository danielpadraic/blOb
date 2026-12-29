import { describe, expect, it } from 'vitest';

import {
  LEGAL_DOCS,
  LEGAL_PRIVACY_VERSION,
  LEGAL_TOS_VERSION,
  LEGAL_UPDATED_LABEL,
  legalVersionsMatch,
} from '@/copy/legalDocs';

function allCopy(doc: 'terms' | 'privacy'): string {
  return LEGAL_DOCS[doc].sections.flatMap((section) => [section.heading, ...section.body]).join('\n');
}

describe('legal documents', () => {
  it('publishes the December 28, 2026 Privacy Policy and Terms', () => {
    expect(LEGAL_TOS_VERSION).toBe('2026-12-28');
    expect(LEGAL_PRIVACY_VERSION).toBe('2026-12-28');
    expect(LEGAL_UPDATED_LABEL).toBe('Last updated December 28, 2026');
    expect(LEGAL_DOCS.terms.version).toBe('2026-12-28');
    expect(LEGAL_DOCS.privacy.version).toBe('2026-12-28');
    expect(LEGAL_DOCS.terms.updated).toBe(LEGAL_UPDATED_LABEL);
    expect(LEGAL_DOCS.privacy.updated).toBe(LEGAL_UPDATED_LABEL);
  });

  it('treats a missing or older saved version as not current', () => {
    expect(legalVersionsMatch('2026-12-28', '2026-12-28')).toBe(true);
    expect(legalVersionsMatch('2026-09-07', '2026-12-28')).toBe(false);
    expect(legalVersionsMatch(null, '2026-12-28')).toBe(false);
  });

  it('keeps body metrics private and uses the blob.mobi contact addresses', () => {
    const privacy = allCopy('privacy');
    expect(privacy).toContain(
      'These remain private to you. Completing a fitness profile does not publish them on your public profile.',
    );
    expect(privacy).toContain('We do not sell your personal information.');
    expect(privacy).toContain('privacy@blob.mobi');
    expect(privacy).not.toContain('blob.app');
    expect(privacy).not.toMatch(/nese/i);
  });

  it('includes the updated Terms sections and blob.mobi contact', () => {
    const terms = allCopy('terms');
    expect(terms).toContain('4. Physical activity and assumption of risk');
    expect(terms).toContain('11. Indemnification');
    expect(terms).toContain('legal@blob.mobi');
    expect(terms).not.toContain('blob.app');
    expect(LEGAL_DOCS.terms.sections).toHaveLength(13);
    expect(LEGAL_DOCS.privacy.sections).toHaveLength(9);
  });
});
