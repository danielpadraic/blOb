import { describe, expect, it, vi } from 'vitest';

import { checkinCtaTitle, stickyCheckinFooterTitle } from '@/lib/challengeCheckin';
import { saveCheckinProofWithClient } from '@/lib/checkin/rpc';
import {
  BEFORE_AFTER_HR_PRESET,
  checkinProofsReady,
  extraProofImageUrls,
  partSatisfies,
  parseProofParts,
  proofImageUrls,
  type ChallengeProof,
} from '@/lib/challengeProofs';
import {
  boardProgressLabel,
  canSendCheckin,
  shouldAutoOpenCheckinCamera,
  checkinComposerPrefill,
  checkinPostBody,
  checkinSendWhyNot,
  checkinStageLabel,
  checkinUploadStayCopy,
  CHECKIN_SAVE_PERMISSION,
  classifyCheckinError,
  didAdvanceBoard,
  incrementDaysCompleted,
  saveCapturedProofLocally,
} from '@/lib/checkin';
import appJson from '../../app.json';

const officialTrio: ChallengeProof[] = BEFORE_AFTER_HR_PRESET.map((item, index) => ({
  id: `proof-${index + 1}`,
  name: item.name,
  method: item.method,
  minutes: item.minutes,
}));

describe('Official Weekly trio', () => {
  it('stays photo, photo, heart rate — no Distance slot', () => {
    expect(officialTrio.map((proof) => proof.method)).toEqual(['photo', 'photo', 'hr']);
  });
});

describe('check-in stages', () => {
  it('uses Begin → Continue → Submit, never log', () => {
    expect(checkinCtaTitle('none')).toBe('Begin');
    expect(checkinCtaTitle('in_progress')).toBe('Continue');
    expect(checkinCtaTitle('ready')).toBe('Submit');
    expect(checkinCtaTitle('submitted')).toBe('Checked in');
    expect(checkinStageLabel('none')).toBe('Begin');
    expect(checkinStageLabel('ready')).toBe('Submit');
    expect(stickyCheckinFooterTitle(false)).toBe('Check in');
    expect(stickyCheckinFooterTitle(true)).toBe('Check in');
  });
});

describe('official weekly proofs', () => {
  it('needs pre-selfie, post-selfie, and heart-rate proof', () => {
    expect(officialTrio).toHaveLength(3);
    expect(officialTrio[0]?.method).toBe('photo');
    expect(officialTrio[1]?.method).toBe('photo');
    expect(officialTrio[2]?.method).toBe('hr');
    expect(checkinProofsReady(officialTrio, {})).toBe(false);
  });

  it('advances 0/N → 1/N only after every image is attached', () => {
    const target = 7;
    const before = 0;
    const empty = parseProofParts({});
    expect(checkinProofsReady(officialTrio, empty)).toBe(false);
    expect(boardProgressLabel(before, target)).toBe('0/7');

    const withImages = parseProofParts({
      'proof-1': { method: 'photo', url: 'https://example.com/pre.jpg' },
      'proof-2': { method: 'photo', url: 'https://example.com/post.jpg' },
      'proof-3': {
        method: 'hr',
        url: 'https://example.com/hr.jpg',
        health: {
          source: 'ocr',
          durationSec: 1800,
          avgHrBpm: 120,
          activityType: 'running',
          sourceName: 'Workout screenshot',
        },
      },
    });
    expect(partSatisfies(officialTrio[0]!, withImages['proof-1'])).toBe(true);
    expect(partSatisfies(officialTrio[1]!, withImages['proof-2'])).toBe(true);
    expect(partSatisfies(officialTrio[2]!, withImages['proof-3'])).toBe(true);
    expect(checkinProofsReady(officialTrio, withImages)).toBe(true);

    const after = incrementDaysCompleted(before, false);
    expect(didAdvanceBoard(before, after)).toBe(true);
    expect(boardProgressLabel(after, target)).toBe('1/7');
  });

  it('blocks a second submit for the same window', () => {
    expect(incrementDaysCompleted(1, true)).toBe(1);
    expect(classifyCheckinError(new Error('ALREADY_LOGGED_TODAY'))).toBe('already');
  });

  it('treats Safari Load failed and dropped fetches as offline, not generic', () => {
    expect(classifyCheckinError(new TypeError('Load failed'))).toBe('offline');
    expect(classifyCheckinError(new TypeError('Failed to fetch'))).toBe('offline');
    expect(classifyCheckinError(new Error('Network request failed'))).toBe('offline');
    expect(classifyCheckinError(new Error('The network connection was lost'))).toBe('offline');
    expect(classifyCheckinError(new Error('The operation was aborted'))).toBe('offline');
    expect(classifyCheckinError(new Error('cancelled'))).toBe('offline');
    expect(classifyCheckinError(new Error('Couldn’t save that proof'))).toBe('upload');
  });

  it('maps MISSING_PROOFS to a missing-proof failure, not a successful post', () => {
    expect(classifyCheckinError(new Error('MISSING_PROOFS'))).toBe('missing');
    expect(classifyCheckinError(new Error('Add every required proof to submit.'))).toBe('missing');
    expect(classifyCheckinError(new Error('PROOF_ALREADY_COUNTS:Official Weekly'))).toBe('reused');
  });

  it('enables Send once a required proof is attached; extras do not count', () => {
    const onePhoto: ChallengeProof[] = [{ id: 'pre', name: 'Pre-workout selfie', method: 'photo' }];
    const twoRequired: ChallengeProof[] = [
      { id: 'pre', name: 'Pre-workout selfie', method: 'photo' },
      { id: 'post', name: 'Post-workout selfie', method: 'photo' },
    ];
    const honorOnly: ChallengeProof[] = [{ id: 'honor', name: 'Honor', method: 'honor' }];
    expect(checkinProofsReady(onePhoto, parseProofParts({}))).toBe(false);
    expect(
      checkinProofsReady(
        twoRequired,
        parseProofParts({ pre: { method: 'photo', url: 'https://example.com/pre.jpg' } }),
      ),
    ).toBe(false);
    expect(
      checkinProofsReady(
        twoRequired,
        parseProofParts({
          pre: { method: 'photo', url: 'https://example.com/pre.jpg' },
          post: { method: 'photo', url: 'https://example.com/post.jpg' },
        }),
      ),
    ).toBe(true);
    expect(checkinProofsReady(honorOnly, {})).toBe(true);
    expect(checkinSendWhyNot(['Pre-workout selfie', 'Post-workout selfie'])).toBe(
      'Pre-workout selfie, Post-workout selfie',
    );
    expect(canSendCheckin(false, false, 'in_progress', false)).toBe(false);
    expect(canSendCheckin(false, true, 'in_progress', false)).toBe(true);
    expect(checkinPostBody('')).toBe('Check-in Complete');
    expect(checkinPostBody('  ')).toBe('Check-in Complete');
    expect(checkinPostBody('Check-in Complete')).toBe('Check-in Complete');
    expect(checkinPostBody('Check In Complete')).toBe('Check-in Complete');
    expect(checkinPostBody('', false)).toBe('Check-in started');
    expect(checkinPostBody('  ', false)).toBe('Check-in started');
    expect(checkinPostBody('legs day', false)).toBe('legs day');
    expect(checkinPostBody('legs day')).toBe('legs day');
    expect(checkinPostBody(' legs day ')).toBe('legs day');
    expect(checkinComposerPrefill('')).toBe('');
    expect(checkinComposerPrefill('Check-in Complete')).toBe('');
    expect(checkinComposerPrefill('Check In Complete')).toBe('');
    expect(checkinComposerPrefill('Check—in Complete')).toBe('');
    expect(checkinComposerPrefill('legs day')).toBe('legs day');
    expect(checkinComposerPrefill('Post a pre-workout selfie.')).toBe('');
    expect(checkinComposerPrefill('How did it go?')).toBe('');
    expect(checkinComposerPrefill('Check-in started')).toBe('');
    expect(canSendCheckin(true, false, 'none', false)).toBe(true);
    expect(canSendCheckin(true, true, 'submitted', false)).toBe(true);
    expect(canSendCheckin(false, true, 'ready', true)).toBe(false);
  });

  it('does not copy gallery or Health files onto the camera roll', async () => {
    expect(await saveCapturedProofLocally({ uri: 'file://pre.jpg', fromLibrary: true })).toEqual({
      saved: false,
      uri: 'file://pre.jpg',
      reason: 'library',
    });
    expect(await saveCapturedProofLocally({ uri: 'health:hw-1', fromLibrary: false })).toEqual({
      saved: false,
      uri: 'health:hw-1',
      reason: 'health',
    });
    expect(await saveCapturedProofLocally({ uri: '', fromLibrary: false })).toEqual({
      saved: false,
      reason: 'empty',
    });
    expect(checkinUploadStayCopy()).toMatch(/Saved to your photos|Kept on this device/);
    expect(CHECKIN_SAVE_PERMISSION).toBe(
      'blOb saves the photos you take so you can resubmit if the upload fails.',
    );
    expect(appJson.expo.ios.infoPlist.NSPhotoLibraryAddUsageDescription).toBe(CHECKIN_SAVE_PERMISSION);
    const mediaPlugin = (appJson.expo.plugins ?? []).find(
      (plugin) => Array.isArray(plugin) && plugin[0] === 'expo-media-library',
    ) as [string, { savePhotosPermission?: string }] | undefined;
    expect(mediaPlugin?.[1]?.savePhotosPermission).toBe(CHECKIN_SAVE_PERMISSION);
  });

  it('Note proof needs written text; a URL does not count', () => {
    const note: ChallengeProof = { id: 'note', name: 'Note', method: 'checkin' };
    expect(partSatisfies(note, { method: 'checkin', text: 'Did the work' })).toBe(true);
    expect(partSatisfies(note, { method: 'checkin', url: 'https://example.com/note.jpg' })).toBe(false);
    expect(partSatisfies(note, { method: 'checkin', text: '   ' })).toBe(false);
    expect(partSatisfies(note, { method: 'checkin', text: 'Did the work', url: 'https://example.com/x.jpg' })).toBe(
      true,
    );
    expect(checkinProofsReady([note], parseProofParts({}))).toBe(false);
    expect(
      checkinProofsReady([note], parseProofParts({ note: { method: 'checkin', url: 'https://example.com/x.jpg' } })),
    ).toBe(false);
    expect(
      checkinProofsReady([note], parseProofParts({ note: { method: 'checkin', text: 'Did the work' } })),
    ).toBe(true);
    expect(canSendCheckin(false, false, 'none', false)).toBe(false);
    expect(canSendCheckin(false, true, 'none', false)).toBe(true);
    expect(
      shouldAutoOpenCheckinCamera({
        skippedAuto: false,
        honorOnly: false,
        hasExistingFrames: false,
        nextPhotoEmpty: true,
        preferHealth: false,
      }),
    ).toBe(true);
    expect(
      shouldAutoOpenCheckinCamera({
        skippedAuto: false,
        honorOnly: false,
        hasExistingFrames: true,
        nextPhotoEmpty: true,
        preferHealth: false,
      }),
    ).toBe(false);
  });

  it('keeps the composer visible when a written note is required too', () => {
    // Prayer needs photo + note. A full-screen camera would hide the note requirement.
    expect(
      shouldAutoOpenCheckinCamera({
        skippedAuto: false,
        honorOnly: false,
        hasExistingFrames: false,
        nextPhotoEmpty: true,
        preferHealth: false,
        needsWrittenProof: true,
      }),
    ).toBe(false);
    // Photo-only challenges still open the camera first.
    expect(
      shouldAutoOpenCheckinCamera({
        skippedAuto: false,
        honorOnly: false,
        hasExistingFrames: false,
        nextPhotoEmpty: true,
        preferHealth: false,
        needsWrittenProof: false,
      }),
    ).toBe(true);
    expect(
      shouldAutoOpenCheckinCamera({
        skippedAuto: false,
        honorOnly: false,
        hasExistingFrames: false,
        nextPhotoEmpty: true,
        preferHealth: false,
        cameraFailed: true,
      }),
    ).toBe(false);
  });

  it('counts a Health attach as the heart-rate slot', () => {
    const hr: ChallengeProof = { id: 'hr', name: 'Heart rate', method: 'hr' };
    expect(partSatisfies(hr, { method: 'hr', healthWorkoutId: 'hw-1' })).toBe(false);
    expect(partSatisfies(hr, { method: 'hr', url: 'https://example.com/hr.jpg' })).toBe(false);
    expect(
      partSatisfies(hr, {
        method: 'hr',
        health: {
          startedAt: '2026-08-26T13:02:00.000Z',
          endedAt: '2026-08-26T13:41:00.000Z',
          durationSec: 2340,
          avgHrBpm: 128,
          activityType: 'running',
          sourceName: 'Apple Watch',
        },
      }),
    ).toBe(true);
    expect(
      partSatisfies(hr, {
        method: 'hr',
        health: {
          durationSec: 900,
          avgHrBpm: 128,
          activityType: 'running',
          sourceName: 'Workout screenshot',
        },
      }),
    ).toBe(false);
    expect(partSatisfies(hr, { method: 'hr' })).toBe(false);
  });
});

const savedRow = {
  id: 'ck-1',
  user_id: 'u1',
  challenge_id: 'c1',
  period_key: '2026-08-24',
  status: 'in_progress',
  proof_parts: {},
  started_at: '2026-08-24T12:00:00.000Z',
  created_at: '2026-08-24T12:00:00.000Z',
};

describe('check-in composer save', () => {
  it('does not clear a required slot that still has a file', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: savedRow, error: null });
    const upload = vi.fn().mockResolvedValue('proofs/c1/pre.jpg');
    await saveCheckinProofWithClient(
      {
        auth: { getUser: async () => ({ data: { user: { id: 'u1' } } }) },
        rpc,
      },
      {
        challengeId: 'c1',
        proof: { id: 'pre', name: 'Pre-workout selfie', method: 'photo' },
        uri: 'file:///cache/blob-save-1.jpg',
        clearProof: true,
      },
      upload,
      async () => 'https://example.com/pre.jpg',
    );
    expect(rpc).toHaveBeenCalledWith(
      'save_checkin_proof',
      expect.objectContaining({
        p_challenge_id: 'c1',
        p_proof_id: 'pre',
        p_clear_proof: false,
      }),
    );
    expect(rpc.mock.calls[0][1].p_proof_part).not.toBeNull();
  });

  it('clears a required proof without uploading', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: savedRow, error: null });
    const upload = vi.fn();
    await saveCheckinProofWithClient(
      {
        auth: { getUser: async () => ({ data: { user: { id: 'u1' } } }) },
        rpc,
      },
      {
        challengeId: 'c1',
        proof: { id: 'pre', name: 'Pre-workout selfie', method: 'photo' },
        clearProof: true,
      },
      upload,
      async () => 'https://example.com/unused.jpg',
    );
    expect(upload).not.toHaveBeenCalled();
    expect(rpc).toHaveBeenCalledWith(
      'save_checkin_proof',
      expect.objectContaining({
        p_challenge_id: 'c1',
        p_proof_id: 'pre',
        p_proof_part: null,
        p_clear_proof: true,
      }),
    );
  });

  it('reads a urls array and still treats a single url as complete', () => {
    const parts = parseProofParts({
      photo: {
        method: 'photo',
        url: 'https://example.com/one.jpg',
        urls: ['https://example.com/one.jpg', 'https://example.com/two.jpg'],
      },
    });
    expect(proofImageUrls(parts.photo)).toEqual([
      'https://example.com/one.jpg',
      'https://example.com/two.jpg',
    ]);
    expect(partSatisfies({ id: 'photo', name: 'Photo', method: 'photo' }, parts.photo)).toBe(true);
    expect(
      extraProofImageUrls([{ id: 'photo', name: 'Photo', method: 'photo' }], parts),
    ).toEqual(['https://example.com/two.jpg']);
    expect(proofImageUrls(parseProofParts({ photo: { method: 'photo', url: 'https://old.jpg' } }).photo)).toEqual([
      'https://old.jpg',
    ]);
  });

  it('saves caption and extra media without a new proof part', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: savedRow, error: null });
    await saveCheckinProofWithClient(
      {
        auth: { getUser: async () => ({ data: { user: { id: 'u1' } } }) },
        rpc,
      },
      {
        challengeId: 'c1',
        notes: 'Crushed legs @friend',
        extraMedia: ['https://example.com/cheer.gif'],
      },
      async () => {
        throw new Error('should not upload');
      },
      async () => 'https://example.com/unused.jpg',
    );
    expect(rpc).toHaveBeenCalledWith(
      'save_checkin_proof',
      expect.objectContaining({
        p_notes: 'Crushed legs @friend',
        p_extra_media: ['https://example.com/cheer.gif'],
        p_proof_id: null,
        p_clear_proof: false,
      }),
    );
  });

  it('overwrites a photo slot with one url and does not re-upload a remote file', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: savedRow, error: null });
    const upload = vi.fn();
    await saveCheckinProofWithClient(
      {
        auth: { getUser: async () => ({ data: { user: { id: 'u1' } } }) },
        rpc,
      },
      {
        challengeId: 'c1',
        proof: { id: 'photo', name: 'Photo', method: 'photo' },
        uri: 'https://example.com/one.jpg',
        urls: ['https://example.com/one.jpg', 'https://example.com/two.jpg'],
      },
      upload,
      async () => 'https://example.com/unused.jpg',
    );
    expect(upload).not.toHaveBeenCalled();
    expect(rpc).toHaveBeenCalledWith(
      'save_checkin_proof',
      expect.objectContaining({
        p_proof_id: 'photo',
        p_proof_part: {
          method: 'photo',
          url: 'https://example.com/one.jpg',
          urls: ['https://example.com/one.jpg', 'https://example.com/two.jpg'],
          fromLibrary: false,
          contentHash: 'object:one.jpg',
          caption: null,
        },
      }),
    );
  });

  it('stores a Health snapshot on the check-in proof part', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: savedRow, error: null });
    const health = {
      startedAt: '2026-08-26T13:02:00.000Z',
      endedAt: '2026-08-26T13:41:00.000Z',
      durationSec: 2340,
      activityType: 'running',
      sourceName: 'Apple Watch',
      avgHrBpm: 148,
      maxHrBpm: 172,
    };
    await saveCheckinProofWithClient(
      {
        auth: { getUser: async () => ({ data: { user: { id: 'u1' } } }) },
        rpc,
      },
      {
        challengeId: 'c1',
        proof: { id: 'hr', name: 'Heart rate', method: 'hr' },
        uri: 'health:hw-1',
        health,
      },
      async () => {
        throw new Error('should not upload');
      },
      async () => 'https://example.com/unused.jpg',
    );
    expect(rpc).toHaveBeenCalledWith(
      'save_checkin_proof',
      expect.objectContaining({
        p_proof_id: 'hr',
        p_health_workout_id: 'hw-1',
        p_proof_part: {
          method: 'hr',
          url: '',
          urls: [],
          healthWorkoutId: 'hw-1',
          health,
          contentHash: 'health:hw-1',
          caption: null,
        },
      }),
    );
  });

  it('keeps Health provenance when the generated workout card is the image', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: savedRow, error: null });
    const health = {
      startedAt: '2026-09-05T13:33:00.000Z',
      endedAt: '2026-09-05T14:14:10.000Z',
      durationSec: 2470,
      activityType: 'strength',
      sourceName: 'Apple Watch',
      avgHrBpm: 108,
    };
    await saveCheckinProofWithClient(
      {
        auth: { getUser: async () => ({ data: { user: { id: 'u1' } } }) },
        rpc,
      },
      {
        challengeId: 'c1',
        proof: { id: 'hr', name: 'Heart rate', method: 'hr' },
        uri: 'file:///tmp/blob-workout-proof-hr.png',
        mimeType: 'image/png',
        health,
        healthWorkoutId: 'hw-1',
        cardVersion: 3,
      },
      async (input) => {
        expect(input.proofType).toBe('workout_card');
        return 'u1/c1/workout_card-1.jpg';
      },
      async () => 'https://example.com/workout_card-1.jpg',
    );
    const call = rpc.mock.calls[0]?.[1] as Record<string, unknown>;
    const part = call.p_proof_part as Record<string, unknown>;
    // The card is a real image on the post AND the Health receipt for the slot.
    expect(part.url).toBe('https://example.com/workout_card-1.jpg');
    expect(part.urls).toEqual(['https://example.com/workout_card-1.jpg']);
    expect(part.cardVersion).toBe(3);
    expect(part.healthWorkoutId).toBe('hw-1');
    expect(part.health).toEqual(health);
    expect(call.p_health_workout_id).toBe('hw-1');
  });

  it('keeps the selfie and adds the recap when HealthKit is attached', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: savedRow, error: null });
    await saveCheckinProofWithClient(
      {
        auth: { getUser: async () => ({ data: { user: { id: 'u1' } } }) },
        rpc,
      },
      {
        challengeId: 'c1',
        proof: { id: 'photo', name: 'Photo', method: 'photo' },
        uri: 'https://example.com/selfie.jpg',
        urls: [
          'https://example.com/selfie.jpg',
          'https://example.com/u1/c1/workout_card-1.jpg',
        ],
        health: { source: 'healthkit', durationSec: 600, activityType: 'traditional_strength_training' },
        healthWorkoutId: 'hw-1',
      },
      async () => {
        throw new Error('should not upload');
      },
      async () => 'https://example.com/unused.jpg',
    );
    const part = (rpc.mock.calls[0]?.[1] as Record<string, unknown>).p_proof_part as Record<
      string,
      unknown
    >;
    expect(part.url).toBe('https://example.com/selfie.jpg');
    expect(part.urls).toEqual([
      'https://example.com/selfie.jpg',
      'https://example.com/u1/c1/workout_card-1.jpg',
    ]);
    expect(part.healthWorkoutId).toBe('hw-1');
  });

  it('does not wipe a selfie when the Health attach is only a health: token', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: savedRow, error: null });
    await saveCheckinProofWithClient(
      {
        auth: { getUser: async () => ({ data: { user: { id: 'u1' } } }) },
        rpc,
      },
      {
        challengeId: 'c1',
        proof: { id: 'photo', name: 'Photo', method: 'photo' },
        uri: 'health:hw-1',
        urls: ['https://example.com/selfie.jpg'],
        health: { source: 'healthkit', durationSec: 2100, activityType: 'traditional_strength_training' },
        healthWorkoutId: 'hw-1',
      },
      async () => {
        throw new Error('should not upload');
      },
      async () => 'https://example.com/unused.jpg',
    );
    const part = (rpc.mock.calls[0]?.[1] as Record<string, unknown>).p_proof_part as Record<
      string,
      unknown
    >;
    expect(part.url).toBe('https://example.com/selfie.jpg');
    expect(part.urls).toEqual(['https://example.com/selfie.jpg']);
    expect(part.healthWorkoutId).toBe('hw-1');
  });

  it('leaves a plain camera still with no Health fields', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: savedRow, error: null });
    await saveCheckinProofWithClient(
      {
        auth: { getUser: async () => ({ data: { user: { id: 'u1' } } }) },
        rpc,
      },
      {
        challengeId: 'c1',
        proof: { id: 'photo', name: 'Photo', method: 'photo' },
        uri: 'file:///tmp/shot.jpg',
      },
      async () => 'u1/c1/photo-1.jpg',
      async () => 'https://example.com/photo-1.jpg',
    );
    const part = (rpc.mock.calls[0]?.[1] as Record<string, unknown>).p_proof_part as Record<string, unknown>;
    expect(part.healthWorkoutId).toBeUndefined();
    expect(part.health).toBeUndefined();
  });
});
