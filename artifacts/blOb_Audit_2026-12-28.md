# blOb end-to-end audit — December 28, 2026

Branch: `blob-beta-three`. Working tree includes uncommitted You/Fitness dashboard fixes that are **not** on https://blob.mobi yet.

This audit did not change production code.

## How this was checked

- Code review of the Expo Router tree (`app/`, `components/`, `hooks/`, `lib/`) plus related Supabase migrations.
- Live visual QA on https://blob.mobi for marketing, login, register, forgot password, Terms, Privacy, and logged-out redirects.
- Signed-in screens (You, Lift, Check-In, Challenges, Home, wallet) were reviewed in code. They were not exercised with a live account in this pass.

Platforms: iOS, Android, and Web share the Expo tree unless noted.

Severity:
- **P0** — scoring, money, proof, or a core flow can complete incorrectly
- **P1** — a real user can lose data, skip a required step, or get stuck
- **P2** — copy, spacing, theme, or a weaker fallback

---

## Auth & Profile

### P1 — No Sign out in the consumer app
- **Screen / flow:** You, Settings / Account, logo menu
- **What happens:** `signOut` exists on the auth hook, but no Expo screen calls it. Account ends at Save password. A shared phone or browser session cannot be ended from the product UI. The unused Next harness still has Sign out.
- **Recommended fix:** Add a Sign out row on Account / Settings that calls `useAuth().signOut()`, then lands on `/login`. Keep it on iOS, Android, and Web.
- **Files:** `hooks/useAuth.ts`, `app/(tabs)/profile/account.tsx`, `components/dashboard/FitnessDashboard.tsx`
- **Platform:** both

### P1 — Finish drops height and weight when Gender is Skip
- **Screen / flow:** Profile Creation, Physical Details
- **What happens:** Gender includes Skip. Height and weight stay on screen. Finish only saves metrics when gender is male or female **and** height **and** weight are filled. A person can type height and weight, leave Skip, tap Finish, and those numbers are discarded with no error.
- **Recommended fix:** If height or weight is filled, either require gender or save the filled metrics without gender. If Skip is chosen, clear or hide the metric fields so the user is not misled.
- **Files:** `app/onboarding/profile-setup.tsx` (`enteredMetrics`, `GENDER_OPTIONS`)
- **Platform:** both

### P1 — Account “Add later” also skips Training and Physical Details
- **Screen / flow:** Profile Creation, step 2
- **What happens:** Copy says home state, birth date, and phone can be added later. **Add later** calls `persistSetup('skipAccount')`, which skips account validation **and** the Training and Physical Details steps, then leaves setup.
- **Recommended fix:** **Add later** should skip only the account fields and continue to Training. Keep a separate skip on Physical Details.
- **Files:** `app/onboarding/profile-setup.tsx` (`skipAccountDetails`, `persistSetup`)
- **Platform:** both

### P1 — Optional profile fields can fail silently after the name saves
- **Screen / flow:** Profile Creation Finish / skip
- **What happens:** Username and display name save first. Training, account, and body metrics write in a second update. If that second write fails, setup still continues and the user thinks the extra fields were stored.
- **Recommended fix:** If the optional write fails, stay on the wizard, show the error, and retry. Do not treat a names-only save as a finished profile when optional fields were entered.
- **Files:** `lib/completeProfileRow.ts`
- **Platform:** both

### P1 — Returning users are not asked again when Terms / Privacy versions change
- **Screen / flow:** Legal gate
- **What happens:** Current docs are version `2026-12-28`. Completeness only checks that acceptance timestamps exist. An older acceptance still opens the app.
- **Recommended fix:** Store and compare `tos_version` / `privacy_version`. If the saved version is older than `LEGAL_TOS_VERSION` / `LEGAL_PRIVACY_VERSION`, send the user back to `/onboarding/legal`.
- **Files:** `utils/validators.ts`, `copy/legalDocs.ts`, `app/onboarding/legal.tsx`
- **Platform:** both

### P1 — iOS offers Google and hides Sign in with Apple
- **Screen / flow:** Login and Create Account
- **What happens:** `usesAppleSignIn` is true and `signInWithApple` exists, but the auth screens only show Email and Google. App Store review commonly requires Apple when another third-party login is offered.
- **Recommended fix:** On iOS only, add Sign in with Apple beside Google. Keep Web and Android on Email + Google.
- **Files:** `components/ui/SocialAuth.tsx`, `app/(auth)/login.tsx`, `app/(auth)/register.tsx`, `hooks/useAuth.ts`, `app.json`
- **Platform:** native iOS

### P1 — Password recovery can land on `/profile` before setup is complete
- **Screen / flow:** Reset password
- **What happens:** After a successful reset, the screen replaces to `POST_LOGIN_HREF` (`/profile`). Tabs are behind the complete-profile guard. An unnamed or legally incomplete account can hit a missing route. Auth callback already uses `postAuthLandingHref`.
- **Recommended fix:** After reset, use the same landing helper as callback: onboarding if incomplete, `/profile` if complete.
- **Files:** `app/auth/reset-password.tsx`, `lib/authRedirect.ts`, `app/_layout.tsx`
- **Platform:** both

### P1 — Create Account primary button starts below the fold on a phone-height screen
- **Screen / flow:** `/register` email step
- **What happens:** Live QA on a 390×844 viewport showed logo, Bob hero, Google, Email, and Password. **Create an Account** sat below the fold until the inner form scrolled. Login keeps **Sign in** in a sticky footer. With the keyboard open, Create is even easier to lose.
- **Recommended fix:** Put **Create an Account** in the AuthShell footer, matching login. Collapse or shrink the Bob hero on the email step.
- **Files:** `app/(auth)/register.tsx`, `components/auth/AuthShell.tsx`, `components/auth/LoginHero.tsx`
- **Platform:** both, worse on native keyboard

### P1 — Native confirm / reset email can omit the app redirect
- **Screen / flow:** Register confirm email, forgot password
- **What happens:** Native `signUp` / `resetPasswordForEmail` set `emailRedirectTo` only when `EXPO_PUBLIC_AUTH_REDIRECT_URL` is a valid `https://…/auth/callback`. If that env is missing, the confirm link may not return to the app.
- **Recommended fix:** Default native email redirects to `https://blob.mobi/auth/callback` when the env var is empty. Keep Web on the current origin callback.
- **Files:** `lib/authRedirect.ts`, `hooks/useAuth.ts`
- **Platform:** native

### P2 — Profile Creation does not continue the marketing / login language
- **Screen / flow:** Legal, then Profile Creation
- **What happens:** Marketing and login use cream `#f8f7ef`, marketing logo, ink `#142e2a`, teal `#087c6e`. After sign-in, Legal and Profile Creation switch to in-app `#F7F7F5`, black primary buttons, and `BlobMascot`. Bob is present and transparent, which is good. The jump still feels like two products. Desktop Web also puts onboarding in a 430px column on a black letterbox, while login is full-bleed cream.
- **Recommended fix:** Keep Profile Creation on the cream marketing palette through the last setup step, with the real logo, Bob, cream fields, and the same teal primary button as login. After setup, enter the locked in-app shell. On desktop Web, use cream full-bleed for `/onboarding/*` the same way login does.
- **Files:** `app/onboarding/legal.tsx`, `app/onboarding/profile-setup.tsx`, `app/onboarding/_layout.tsx`, `app/_layout.tsx`, `components/auth/AuthShell.tsx`
- **Platform:** both; letterbox is Web

### P2 — Health, notifications, and interests are not Profile Creation steps
- **Screen / flow:** Onboarding wizard
- **What happens:** Steps are Profile, Account, Training, Physical Details. Health is asked later on You. Push is requested when tabs mount, even though `lib/push.ts` says never on launch. Interests prompt only on Home, while post-login land is `/profile`.
- **Recommended fix:** After Physical Details, add optional Health (native) and notifications steps with honest Web copy. Keep body metrics private. Do not block Finish on Health.
- **Files:** `app/onboarding/profile-setup.tsx`, `hooks/usePushNotifications.ts`, `lib/push.ts`, `components/interests/InterestsHomeHost.tsx`
- **Platform:** Health / push native; interests both

### P2 — Register gate has two buttons that do the same thing
- **Screen / flow:** `/register`
- **What happens:** **Continue with Email** and **Create an Account** both open the email form.
- **Recommended fix:** Keep one email path on the gate.
- **Files:** `app/(auth)/register.tsx`
- **Platform:** both

### P2 — Forgot-password can show raw server text; Back uses history
- **Screen / flow:** `/forgot-password`
- **What happens:** Errors prefer `error.message`. Back uses `router.back()`, which can leave the auth flow on a refresh or deep link.
- **Recommended fix:** Use `getAuthFormMessage`. Back should `replace('/login')`.
- **Files:** `app/(auth)/forgot-password.tsx`
- **Platform:** both

### P2 — Reset password uses Alert and in-app chrome
- **Screen / flow:** `/auth/reset-password`
- **What happens:** Success uses `Alert.alert`, which is weak on Web, and the screen leaves the cream auth shell.
- **Recommended fix:** Stay on AuthShell and show an in-page success line.
- **Files:** `app/auth/reset-password.tsx`
- **Platform:** both

### P2 — Profile photo permission copy is Settings-only
- **Screen / flow:** Profile Creation photo
- **What happens:** Denied library access throws “Turn on photo access in Settings.” Web has no Settings path like iOS.
- **Recommended fix:** On Web, open the file picker without that Settings sentence. Keep native Settings copy.
- **Files:** `lib/profilePhoto.ts`, `app/onboarding/profile-setup.tsx`
- **Platform:** Web copy; native OK

### P2 — Body-metrics later form has no Gender Skip
- **Screen / flow:** `/profile/body-metrics`
- **What happens:** Onboarding allows Skip. The later form requires male / female. Copy still says always private.
- **Recommended fix:** Match onboarding: allow Skip, and save height / weight independently if that is the product rule.
- **Files:** `components/profile/BodyMetricsForm.tsx`
- **Platform:** both

### What works
- Live marketing homepage, cream login, Google + email, Terms / Privacy dated December 28, 2026.
- Logged-out `/feed`, `/profile`, and `/onboarding/profile-setup` redirect to login.
- Login email step keeps Sign in in the footer on a phone-height screen.
- AuthShell is cream, not the old black shell. Logo is the real marketing mark. Bob is transparent.
- Profile Creation uses KeyboardFormShell, private-metrics copy, and skippable Physical Details.
- Body metrics stay off the public profile unless the owner later opts in. Setup forces `show_fitness_stats_publicly: false`.

---

## You / Fitness dashboard

Uncommitted local fixes already in the working tree:
- Same-day Health prompt
- Official Fitness Live row at 0 days, one collapsed card
- Goal editor prefilled numbers, cadence conversion, keyboard shell
- You title `paddingTop: 10`

Those fixes are **not** on production until commit, push, and (for native) the next EAS build.

### P1 — Check-in calendar can mark a Ready day complete
- **Screen / flow:** You calendar
- **What happens:** Official Board counts a day only when `status === 'submitted'`. The dashboard calendar uses `officialBoardDayComplete` with no status check. The check-in query also omits `status`, `submitted_at`, selfie columns, and `health_workout_id`. A Ready row with every slot filled can paint Complete. A real Official day stored only on `health_workout_id` can be missed.
- **Recommended fix:** Select `status`, `submitted_at`, selfie columns, and `health_workout_id`. Count a calendar day complete only with the same submitted + slots rule as `officialBoardDaysByUser`.
- **Files:** `hooks/useFitnessDashboard.ts`, `lib/checkin/officialDay.ts`
- **Platform:** both

### P1 — Exercise `> 300` heuristic treats long real sessions as seconds
- **Screen / flow:** Exercise ring
- **What happens:** `exerciseDayMinutes` divides any day `> 300` by 60. Health Connect writes session length in minutes. A 6-hour hike (360 min) becomes 6 min. This lock is HealthKit seconds ÷ 60, not “any number over 300.”
- **Recommended fix:** Convert seconds only when the source is HealthKit / stored seconds. Leave Health Connect minutes alone. Keep Exercise = max(Health, Lift).
- **Files:** `lib/dashboard/ringGoals.ts`, `services/health/healthConnect.ts`, `services/health/appleBody.ts`
- **Platform:** Android most at risk; both if a stored day is already minutes

### P1 — Year calendar and Year rings cover different days
- **Screen / flow:** You, Year range
- **What happens:** Rings / charts use the last 365 days. The calendar uses January 1 through today. On December 28, rings include late December last year; the calendar does not. Empty copy says “this year.”
- **Recommended fix:** Use one Year window for rings, charts, and calendar. Prefer calendar year if the chip says Year, or rename the chip if the window stays last-365.
- **Files:** `lib/dashboard/range.ts`, `lib/dashboard/calendar.ts`, `lib/dashboard/ringGoals.ts`
- **Platform:** both

### P2 — Official Live host id always prefers the weekly room
- **Screen / flow:** You, Live Challenges
- **What happens:** The uncommitted helper always opens the weekly id when that room exists. If weekly is settled and monthly is still live, the card can show monthly progress and still open the weekly host.
- **Recommended fix:** Open the weekly host when weekly is live. If only monthly is live, still open the weekly host **only if** that host is the live Official room; otherwise open the live monthly id and let the existing monthly→weekly redirect run when the host is live.
- **Files:** `lib/dashboard/liveChallenges.ts`
- **Platform:** both

### P2 — Denied Health scan can leave a stale workout prompt
- **Screen / flow:** You workout prompt
- **What happens:** If Health auth is `denied`, or the provider is missing, `scan` returns without clearing the current workout / targets.
- **Recommended fix:** Clear workout and targets on those early returns.
- **Files:** `hooks/useHealthLogPrompt.ts`
- **Platform:** native

### P2 — Placement lookup failure skips uniqueness
- **Screen / flow:** Workout prompt
- **What happens:** `fetchWorkoutPlacements(...).catch(() => new Map())` can offer a workout already used on a same-tier challenge.
- **Recommended fix:** If placements fail, hide the prompt rather than offering a possibly used workout.
- **Files:** `hooks/useHealthLogPrompt.ts`
- **Platform:** native

### P2 — Web has no Health empty state
- **Screen / flow:** You rings on Web
- **What happens:** Allow Health is native-only. If the phone never synced, rings sit at 0 / Lift-only with no “open the iOS or Android app” line.
- **Recommended fix:** On Web, show an honest empty state: Health numbers appear after the phone app syncs. Do not add a dead Allow Health button.
- **Files:** `components/dashboard/FitnessDashboard.tsx`, `lib/health/howTo.ts`
- **Platform:** Web

### P2 — Android Stand ring stays empty
- **Screen / flow:** Stand ring
- **What happens:** Health Connect body fetch has steps, calories, exercise, sleep, and heart. It does not read stand hours. Stand is Apple-only today.
- **Recommended fix:** If Health Connect has no stand equivalent, label Stand as available from Apple Health, or hide the Stand ring on Android with honest copy. Do not invent stand hours.
- **Files:** `services/health/healthConnect.ts`, `components/dashboard/FitnessDashboard.tsx`
- **Platform:** Android

### P2 — Peer Live rows still hide until the first log
- **Screen / flow:** You, Live Challenges
- **What happens:** Official now shows at 0 days in the uncommitted tree. Other joined live challenges still `continue` when days or quantity logged is 0.
- **Recommended fix:** Show every joined live challenge, with `0 of N` until the first check-in.
- **Files:** `hooks/useFitnessDashboard.ts`
- **Platform:** both

### P2 — Other dashboard hydration gaps
- Dashboard loading ignores `loggable.isLoading`, so calendar duties and peer Live rows can pop in after “Loading your effort…”.
- Check-ins cap at 400, stored workouts at 200 with a UTC start, Lift history at 80. Year / heavy use can drop older days.
- Official duties use America/Chicago; calendar cells use the phone zone. Near midnight those dates can disagree.
- Ring goals and range persist without a user id, so two accounts on one device share them.
- Custom range with bad dates goes blank with no field error.
- UTC device zone blanks the dashboard because `dashboardZone` refuses UTC.
- Overnight workout that started yesterday does not prompt today, because same-day uses `startedAt`.
- **Platform:** both, except Health prompt native-only

### What works
- Rings, range chips, private body metrics, ChromeOverlay goal editor, and You-only dashboard.
- Uncommitted same-day prompt, Official 0-day row, goal prefill, and title spacing look correct in code.
- Exercise = max(Health, Lift) holds in `ringTotals`.
- Web has no HealthKit; check-in still has photo / gallery.

---

## Lift

### P1 — Changing cardio type adds a second row
- **Screen / flow:** Lift session, Cardio card
- **What happens:** The cardio title is labeled “Change cardio type”, but the handler opens Add cardio and always appends a new timed row.
- **Recommended fix:** Change method should update the current row’s cardio type / method. Do not insert a second row.
- **Files:** `app/(tabs)/lift/[id].tsx`, `components/lift/TimedRowCard.tsx`
- **Platform:** both

### P1 — Typed weight / reps / duration are not in the draft until blur
- **Screen / flow:** Lift session set fields
- **What happens:** `NumberField` keeps local text and commits on blur. Autosave, Save, Complete, and background flush persist `draft`, so a typed number can vanish if the field never blurs.
- **Recommended fix:** Commit on change, or flush focused fields before save / complete / background. Wrap set fields in `KeyboardField` so the keyboard does not cover them.
- **Files:** `components/lift/NumberField.tsx`, `components/lift/DurationField.tsx`, `app/(tabs)/lift/[id].tsx`
- **Platform:** both

### P1 — Saving a second open session silently Completes the previous draft
- **Screen / flow:** Start this again, Overload, import, Save
- **What happens:** One open session is enforced by completing the other open row. That skips the Complete gate and does not recompute `weight_moved`.
- **Recommended fix:** If another open session exists, ask to Complete or discard it. If it is completed, run the same leftover check and weight-moved recompute as the Complete button.
- **Files:** `supabase/migrations/20260908140000_lift_complete_favorite_and_weight_moved.sql`, Lift start / save RPCs, `app/(tabs)/lift/index.tsx`
- **Platform:** both

### P1 — Set fields are not lifted above the keyboard
- **Screen / flow:** Lift session
- **What happens:** `KeyboardFormShell` scrolls a field only after `setFieldFocused`. Lift `NumberField` never calls that. Bottom sets can sit under the keys and the Play / Save / Complete row. iOS inset helps a bit; Android and Web are weaker.
- **Recommended fix:** Wrap each set field in `KeyboardField`, or call `scrollFieldIntoView` on focus.
- **Files:** `components/lift/NumberField.tsx`, `components/lift/SetRow.tsx`, `components/ui/KeyboardFormShell.tsx`
- **Platform:** both

### P2 — Session footer sits close to the floating tab pill
- **Screen / flow:** Lift logging footer
- **What happens:** The pill peeks 18px into the scene. Logging uses a 10px seat. Other Lift stickies use `tabBarLift(..., 'sticky')`.
- **Recommended fix:** Use the same sticky lift as the rest of the app so Play / Save / Complete clear the pill.
- **Files:** `lib/lift/footerPad.ts`, `components/navigation/BlobTabBar.tsx`
- **Platform:** phone and narrow Web

### P2 — Change exercise still offers Cardio / Rest, and those add a row
- **Screen / flow:** Swap exercise
- **What happens:** Swap opens the same picker. Empty search still shows Cardio and Rest. Picking one clears swap and inserts a new timed row.
- **Recommended fix:** Hide Cardio / Rest while swapping a strength exercise.
- **Files:** `components/lift/AddExerciseSheet.tsx`, `app/(tabs)/lift/[id].tsx`
- **Platform:** both

### P2 — Standalone timer Play can run a stale round list
- **Screen / flow:** Lift timer
- **What happens:** Editing the plan does not regenerate rounds. Play uses `rounds`, not `plan`.
- **Recommended fix:** Regenerate rounds whenever the plan changes, or Play from the current plan.
- **Files:** `app/(tabs)/lift/timer.tsx`
- **Platform:** both

### P2 — Other Lift issues
- Most Lift sheets leave the tab pill visible and tappable. Share hides it.
- Complete looks enabled while leftovers remain; the leftover line is accessibility-only.
- Rename commits on checkmark / submit, not blur.
- Play does not mark Tabata rounds Done, so Complete stays blocked until 16 checks.
- History Completed weight uses the first row’s unit.
- History fetch caps at 80.
- Native standalone timer uses `localStorage`, which native often lacks.
- Auto-title can rewrite a custom name that looks like `Chest · Sep 6`.
- Cardio-only auto title is date-only.
- **Platform:** both

### What works
- Start / resume, Add Exercise catalog, supersets, auto titles, Cardio / Rest insert, Play / Tabata overlay, Save as draft, Complete leftover gate, weight moved from checked work sets, History tabs, Share sheet, ChromeOverlay sheets, HealthKit link after Complete on iOS only.

---

## Check-In

### P0 — Past-day Official Check-In writes submitted from the client
- **Screen / flow:** Official Fitness Board day chip → Check-In
- **What happens:** Today’s Official Send goes through `official_coin_checkin` / `submit_checkin`. A past Chicago day saves slots with a direct `challenge_checkins` update, then Send sets `status: 'submitted'` from the client and mirrors the sibling room with another client write. Owner-update RLS allows this while the challenge is live. That bypasses server `submit_checkin`, proof-ready checks, progress refresh, and the normal Live post insert.
- **Recommended fix:** Add a server RPC for a past Official day that checks proofs, stamps both rooms, updates progress, and writes Live. Remove the client `status: 'submitted'` update.
- **Files:** `app/(tabs)/challenges/[id]/submit.tsx`, `lib/officialPairCheckin.ts`, `supabase/migrations/20260820390000_challenge_checkins_live_start_rls.sql`
- **Platform:** both

### P1 — Screenshot / OCR heart-rate proof can Send without 30 minutes or elevated HR
- **Screen / flow:** Official Workout slot, especially Web
- **What happens:** Health attach enforces duration and elevated HR. The HR slot itself is filled by any URL, Health id, or health blob. OCR is advisory and does not block Send. Official copy still requires at least 30 minutes of elevated heart rate.
- **Recommended fix:** For Official HR, require either a Health workout that passes the 30-minute elevated-HR gate, or an OCR / screenshot read that meets the same minutes and HR floor. If OCR cannot read the numbers, keep Send blocked and say why. Do not weaken the Official proof lock.
- **Files:** `lib/challengeProofs.ts`, `lib/health/attachProof.ts`, `hooks/useWorkoutOcr.ts`, `app/(tabs)/challenges/[id]/submit.tsx`
- **Platform:** both; Web is screenshot-first

### P2 — Official sibling submit can fail quietly
- **Screen / flow:** Official Send
- **What happens:** `official_coin_checkin` submits the sibling and, on error, logs and continues. Weekly can land while Monthly does not.
- **Recommended fix:** If the sibling stamp fails, surface the error and retry. Do not show a full success if only one room counted.
- **Files:** `supabase/migrations/20260925190000_official_coin_rooms.sql`, `lib/officialPairLive.ts`
- **Platform:** both

### P2 — Web never rasterizes the Health recap card
- **Screen / flow:** Check-In recap
- **What happens:** `buildWorkoutCard` returns immediately on Web. Native draws the recap JPEG. Web still shows OCR / Health chips.
- **Recommended fix:** Keep the honest Web fallback, and say the recap card is drawn in the phone app. Do not block Web Send.
- **Files:** `app/(tabs)/challenges/[id]/submit.tsx`, `components/health/WorkoutCardRedrawHost.tsx`
- **Platform:** Web

### P2 — Android camera is missing the Use workout chip
- **Screen / flow:** Proof camera
- **What happens:** The Health chip is iOS-only. Android still auto-opens Health on submit, so it is not a dead end.
- **Recommended fix:** Show the same Health chip on Android when Health Connect is available.
- **Files:** `components/challenge/ProofUploader.tsx`
- **Platform:** Android

### P2 — Camera chrome says Send; Overview says Begin / Continue / Submit
- **Screen / flow:** Check-In camera
- **What happens:** Overview CTA uses Begin / Continue / Submit. Camera chrome says Send.
- **Recommended fix:** Use Submit on the camera chrome when that is the check-in action. Keep check-in as the noun.
- **Files:** `components/challenge/CheckinCameraChrome.tsx`, `lib/challengeCheckin.ts`
- **Platform:** both

### What works
- Official slots: pre selfie, post selfie, 30-min elevated HR.
- One proof may count for one weekly plus one monthly; two weeklies are blocked.
- Today’s Official Send uses the pair RPC. Monthly ids redirect to the weekly host. Confirmed Send lands on Live.
- Consistency, points, and distance formats exist. Web camera uses `getUserMedia` or gallery.

---

## Challenges

### P1 — Cover crop uses React Native Modal
- **Screen / flow:** Challenge create cover
- **What happens:** `ChallengeCoverCrop` uses RN `Modal`, which covers chrome. The product lock is ChromeOverlay for in-app sheets.
- **Recommended fix:** Replace the Modal with ChromeOverlay. Keep crop, cancel, and confirm.
- **Files:** `components/challenge/create/ChallengeCoverCrop.tsx`
- **Platform:** both

### P2 — Join sheet says “credits,” not Coins
- **Screen / flow:** Join confirm
- **What happens:** Pay line, CTA, and prize say credits. Wallet and create say Coins.
- **Recommended fix:** Use Coins everywhere people see a Coin amount. Keep `$` for cash.
- **Files:** `lib/challenge/mechanics.ts`, `components/challenge/JoinConfirmSheet.tsx`
- **Platform:** both

### P2 — User-facing “Buy-in” instead of Entry fee
- **Screen / flow:** Lobby filter, wallet receipt, create cash line
- **What happens:** Several surfaces still say Buy-in. Join / create / marketing already say Entry fee.
- **Recommended fix:** Replace visible Buy-in with Entry fee. Do not rename SQL `buy_in_amount`.
- **Files:** `components/challenge/LobbyFilterSheet.tsx`, `lib/lobbyChallenge.ts`, `lib/walletReceipt.ts`, `lib/copy.ts`
- **Platform:** both

### P2 — Board still says “Total prize pool”
- **Screen / flow:** Challenge Board
- **What happens:** Board copy says Total prize pool. Create / join use Prize.
- **Recommended fix:** Change visible Board copy to Prize. Do not rename SQL `prize_pool`.
- **Files:** `lib/copy.ts`, `components/challenge/ChallengeBoard.tsx`
- **Platform:** both

### What works
- Simple and Advanced create, skill confirmation, join confirm via ChromeOverlay, Overview / Board / Live tabs.
- Host rigor Friendly / Normal / Strict. Official cash locked Strict.
- Official vs user rooms. Cash shown as `$`. No user-facing Bucks in the Expo UI.

---

## Social

### P1 — Messages dropdown hides the full inbox once any chat exists
- **Screen / flow:** Header messages
- **What happens:** Empty state can open `/messages`. With conversations, the header lists only 8 rows and has no See all. Messages is a hidden tab. Inbox close falls back to Friends.
- **Recommended fix:** Add See all that opens `/messages`. Keep the 8-row preview.
- **Files:** `components/wallet/TabChrome.tsx`, `app/(tabs)/messages/index.tsx`
- **Platform:** both

### P2 — `/wallet/settlements` sits outside tab chrome
- **Screen / flow:** Wallet See all
- **What happens:** Settlements is not under `(tabs)`, so the floating tab bar and header wallet / bell disappear. The root stack also does not list it under the signed-in guard.
- **Recommended fix:** Move settlements under the tabs tree, or wrap it in the same chrome. Guard it as a signed-in route.
- **Files:** `app/wallet/settlements.tsx`, `components/wallet/WalletHome.tsx`, `app/_layout.tsx`
- **Platform:** both

### P2 — Not-found “Go home” points at `/feed`
- **Screen / flow:** `+not-found`
- **What happens:** Logged-out `/feed` is guarded and currently redirects to login, which is acceptable. A signed-in incomplete account can still miss the right landing.
- **Recommended fix:** Point Go home at `/` and let `indexLanding` choose marketing, login, onboarding, or You.
- **Files:** `app/+not-found.tsx`, `lib/routes.ts`
- **Platform:** both

### P2 — Dev routes are reachable by URL
- **Screen / flow:** `/dev-workout-card`, `/dev-live-thread`
- **What happens:** Unlinked, but not behind the signed-in guard. `/dev-workout-card` includes a real Watch workout sample.
- **Recommended fix:** Hide these routes in production builds.
- **Files:** `app/dev-workout-card.tsx`, `app/dev-live-thread.tsx`, `app/_layout.tsx`
- **Platform:** both

### P2 — Wave Web camera-unavailable path is weaker than Round
- **Screen / flow:** Wave capture
- **What happens:** Wave skips the Round / post `webFallback` flag. Gallery still exists, so it is not a dead control.
- **Recommended fix:** Use the same camera-unavailable + gallery path as Round.
- **Files:** `components/capture/CaptureStudio.tsx`
- **Platform:** Web

### What works
- Home feed, Waves / Rounds, DMs, wallet sheet, notifications bell, Settings rows.
- Web uses in-app alerts. Native push is requested after tabs mount.
- Most sheets use ChromeOverlay. Remaining RN Modal uses: cover crop, admin reports, admin errors.

---

## Marketing

### P2 — Marketing says “Log in”; product lock is Sign in
- **Screen / flow:** Public homepage
- **What happens:** Live homepage nav says Log in. Auth screens say Sign in.
- **Recommended fix:** Change the homepage label to Sign in. Keep the `/login` route.
- **Files:** `components/marketing/MarketingHome.web.tsx`, `lib/marketingLanding.test.ts`
- **Platform:** Web

### What works
- Live https://blob.mobi/ shows the full marketing page, cream palette, real logo, Bob, Entry fee / Prize / Check in.
- Log in goes to `/login`. Try blOb goes to register.
- Terms and Privacy are public and dated December 28, 2026.
- Native logged-out `/` goes to login; the marketing HTML page is Web-only by design.
- Profile Creation does **not** yet continue this language; see Auth & Profile.

---

## Fix first

1. **P0** Move past-day Official Send onto a server RPC. Stop the client from writing `status: 'submitted'`.
2. **P1** Block Official HR Send unless the proof meets 30 minutes and elevated heart rate, including screenshots.
3. **P1** Add Sign out on Account / Settings.
4. **P1** Fix Profile Creation: Add later should skip only account fields; Finish must not drop height / weight on Gender Skip; optional save failures must show.
5. **P1** Put Create an Account in the register footer, and add Sign in with Apple on iOS.
6. **P1** Lift: commit typed set numbers before save, change cardio without adding a row, and stop silently completing the previous draft.
7. **P1** You calendar: count a day complete only when the check-in is submitted, matching the Official Board.
8. **P1** Exercise ring: divide by 60 only for HealthKit seconds, never for Health Connect minutes.
9. **P1** Re-gate Terms / Privacy when the legal version changes. Land password reset with the same incomplete-profile helper as callback.
10. **P1** Replace challenge cover crop Modal with ChromeOverlay. Align Year rings and Year calendar to one window.

## Human follow-up after the next signed-in QA

You will need a signed-in account. This audit could not open You, Lift, or Check-In without one.

1. Open https://blob.mobi/login
2. Tap **Continue with Email**
3. Paste the account email and password
4. Tap **Sign in**
5. Confirm the page shows **You**
6. If a setup screen appears, stop and say so

Then check, in order:
1. You: title clearance, rings, Edit goals numbers, Live Challenges Official row
2. Lift: type a weight, leave the field, Save, reopen
3. Official Fitness: today’s check-in slots, then a past Board day
4. Account: look for Sign out

If a page shows an error, copy the exact sentence on screen.
