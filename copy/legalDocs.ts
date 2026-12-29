export const LEGAL_TOS_VERSION = '2026-12-28';
export const LEGAL_PRIVACY_VERSION = '2026-12-28';
export const LEGAL_UPDATED_LABEL = 'Last updated December 28, 2026';

/** True only when the saved Terms and Privacy versions match the documents on screen. */
export function legalVersionsMatch(
  tosVersion?: string | null,
  privacyVersion?: string | null,
): boolean {
  return (
    String(tosVersion ?? '').trim() === LEGAL_TOS_VERSION &&
    String(privacyVersion ?? '').trim() === LEGAL_PRIVACY_VERSION
  );
}

export type LegalDocId = 'terms' | 'privacy';

export type LegalSection = {
  heading: string;
  body: string[];
};

export const LEGAL_DOCS: Record<
  LegalDocId,
  { title: string; version: string; updated: string; sections: LegalSection[] }
> = {
  terms: {
    title: 'Terms of Service and User Agreement',
    version: LEGAL_TOS_VERSION,
    updated: LEGAL_UPDATED_LABEL,
    sections: [
      {
        heading: '1. Agreement',
        body: [
          'These Terms of Service and this User Agreement (“Terms”) govern your use of blOb, including the website (blob.mobi), mobile applications, and related services (the “Service”).',
          'By creating an account or using the Service, you agree to these Terms. If you do not agree, do not use the Service.',
        ],
      },
      {
        heading: '2. Eligibility',
        body: [
          'You must be at least 18 years old and able to form a binding contract to use the Service.',
          'You are responsible for the accuracy of the information you provide and for keeping your login credentials secure.',
          'Certain challenges may be unavailable in your location. We may use IP address or just-in-time location to enforce eligibility. If a challenge is restricted, you will see a clear message that it is not available in your state.',
        ],
      },
      {
        heading: '3. Contests of skill',
        body: [
          'You will only create or join contests of your own personal effort and skill. No gambling, pure chance, or risk-based activity without personal skill or involvement is permitted.',
          'Official challenges and user-created challenges on blOb are contests of personal effort and skill. They are not lotteries, raffles, or games of chance.',
          'We may remove a challenge, withhold a payout, or close an account if a contest is chance-based, misrepresented, or otherwise prohibited.',
        ],
      },
      {
        heading: '4. Physical activity and assumption of risk',
        body: [
          'Many challenges involve physical activity, exercise, or exertion. You are solely responsible for determining whether any activity is appropriate for you.',
          'blOb does not provide medical advice. Consult a physician before beginning any new exercise program.',
          'You assume all risks of injury, illness, or other harm arising from your participation in physical challenges or from any proof you submit.',
          'To the fullest extent permitted by law, blOb is not liable for injuries or damages resulting from your physical activity on or off the Service.',
        ],
      },
      {
        heading: '5. Coins and real money',
        body: [
          'Coins are in-app rewards for showing up. They have no cash value, are not legal tender, and are not interchangeable with real-money balances.',
          'Real-money balances are used for Official and other paid challenges. They are not a bank deposit. Available balances and withdrawals are subject to identity checks, payment-processor rules, fees, minimum amounts, and applicable law.',
          'Official prizes are not credited as Coins. Coin grants never move Official prize money.',
          'You are responsible for any taxes on prizes or earnings. We may issue tax forms where required by law.',
        ],
      },
      {
        heading: '6. Official challenges and paid contests',
        body: [
          'Official challenge days are determined in America/Chicago time. Daily Official windows end at 11:59 p.m. Central Time unless the challenge rules state otherwise.',
          'Joining a paid or Official challenge may require a stake, identity verification, and acceptance of the specific challenge rules shown before you join.',
          'If you drop, miss a required proof, or violate the rules, you may forfeit your stake according to those rules.',
          'Cash-out is a separate process subject to KYC, fees, and a minimum withdrawal amount. Promo or credit balances cannot be cashed out.',
        ],
      },
      {
        heading: '7. Proof, fairness, and enforcement',
        body: [
          'Some challenges require proof, such as a selfie, a heart-rate screenshot, a HealthKit or Health Connect workout, or another method listed on the challenge.',
          'We may review, flag, or reject proof that is incomplete, reused, or not yours. Competitors may flag proof. Repeated abuse can result in removal from a challenge or the Service.',
          'You may not delete posts used as challenge proof in order to evade review.',
          'Hosts and designated moderators may use published Board tools (excuse a miss, count a day, remove a counted day) only as allowed by the challenge’s rigor setting. Official cash challenges follow stricter rules.',
        ],
      },
      {
        heading: '8. Your content',
        body: [
          'You retain ownership of content you post. You grant blOb a non-exclusive license to host, display, and distribute that content as needed to operate the Service.',
          'Do not post content that is illegal, infringing, or that you do not have the right to share.',
        ],
      },
      {
        heading: '9. Accounts and termination',
        body: [
          'We may suspend or terminate an account that violates these Terms, applicable law, or challenge rules.',
          'You may close your account by contacting support. Some records, including payment, grant, health-proof, and legal-acceptance records, are retained as required by law or to complete open contests.',
        ],
      },
      {
        heading: '10. Disclaimers and limitation of liability',
        body: [
          'The Service is provided “as is.” We do not warrant uninterrupted availability or that every challenge will fill or pay out.',
          'To the fullest extent permitted by law, blOb is not liable for indirect, incidental, special, or consequential damages, or for lost profits, arising from your use of the Service, including any physical injury or monetary loss.',
          'Nothing in these Terms limits liability that cannot be limited under applicable law.',
        ],
      },
      {
        heading: '11. Indemnification',
        body: [
          'You agree to indemnify and hold blOb harmless from claims arising out of your content, your challenges, your physical activity, or your violation of these Terms, to the extent permitted by law.',
        ],
      },
      {
        heading: '12. Changes',
        body: [
          'We may update these Terms. The version identifier and last-updated date appear at the top of this document. Continued use after an update constitutes acceptance of the revised Terms where permitted by law.',
        ],
      },
      {
        heading: '13. Contact',
        body: ['Questions about these Terms: legal@blob.mobi'],
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    version: LEGAL_PRIVACY_VERSION,
    updated: LEGAL_UPDATED_LABEL,
    sections: [
      {
        heading: '1. Scope',
        body: [
          'This Privacy Policy describes how blOb (“we,” “us,” or “our”) collects, uses, and shares information when you use the blOb website (blob.mobi), mobile applications, and related services (the “Service”).',
          'It does not cover third-party sites, payment processors, or health platforms except as described below.',
        ],
      },
      {
        heading: '2. Information we collect',
        body: [
          'Account data: email, display name, username, password (hashed), and authentication identifiers (including Google sign-in if you choose it).',
          'Profile data you choose to add: photo, bio, and training preferences.',
          'Body metrics you choose to add: gender, height, weight, body-fat estimate, and related fields. These remain private to you. Completing a fitness profile does not publish them on your public profile.',
          'Health and activity data: workouts, duration, distance, heart-rate information, and related proof you choose to attach from Apple Health, Google Health Connect, screenshots, or other sources. We only receive what you actively submit or authorize.',
          'Usage data: challenges you create or join, proofs you submit, messages, friend relationships, notifications, device tokens, and basic device/browser information.',
          'Location data: coarse location derived from IP address for general service operation and eligibility checks. Precise location is requested only when needed for a specific paid or restricted action and only with your permission.',
          'Payment data: information needed to process real-money activity is handled by our payment and identity vendors. We do not store full card numbers.',
        ],
      },
      {
        heading: '3. How we use information',
        body: [
          'To operate your account, wallet, notifications, and challenges.',
          'To display the private fitness dashboard and activity rings only to you.',
          'To match you with appropriate challenges and to place Official competitors fairly. Body metrics used for placement are not shown on your public profile unless you explicitly choose to share fitness stats.',
          'To credit Coin grants, write ledger rows, and show balances.',
          'To review proof, detect fraud, enforce contest rules, and meet legal obligations including identity verification for real-money activity.',
          'To improve the Service and communicate with you about your account.',
        ],
      },
      {
        heading: '4. Sharing',
        body: [
          'Public profile fields you set (name, username, photo, bio) can be seen by other users.',
          'Challenge proofs and posts you attach to a challenge are visible to people who can see that challenge.',
          'We share data with infrastructure, analytics, push-notification, and payment vendors as needed to run the Service.',
          'We may disclose information if required by law or to protect the safety of users or the integrity of a contest.',
          'We do not sell your personal information.',
        ],
      },
      {
        heading: '5. Retention',
        body: [
          'We keep account, ledger, grant, notification, health-proof, and legal-acceptance records for as long as your account is open and as required after closure to complete contests, prevent fraud, and meet tax or regulatory duties.',
          'You may request access or deletion of personal data subject to those legal holds.',
        ],
      },
      {
        heading: '6. Your choices',
        body: [
          'You can edit profile fields in the app. Body metrics remain private unless you turn on public fitness stats.',
          'You control which health data you attach to a check-in.',
          'You can disable push notifications in system settings. In-app alerts still work.',
          'You can contact privacy@blob.mobi to request a copy of your data or to ask that we delete what the law allows us to delete.',
        ],
      },
      {
        heading: '7. Children',
        body: [
          'The Service is not directed to anyone under 18. We do not knowingly collect personal information from children.',
        ],
      },
      {
        heading: '8. Changes',
        body: [
          'We may update this Privacy Policy. The version identifier and last-updated date appear at the top of this document. Material changes will be communicated as required by law.',
        ],
      },
      {
        heading: '9. Contact',
        body: ['Privacy questions: privacy@blob.mobi'],
      },
    ],
  },
};

export const SKILL_ATTESTATION =
  'I will only create or join contests of my own personal effort and skill. No gambling, pure chance, or risk-based activity without personal skill.';
