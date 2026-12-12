# GitInsight implementation roadmap

Work through the phases in order. Check a phase off after its acceptance check passes.

| Done | Phase | Work and acceptance check |
| --- | --- | --- |
| [ ] | 1. Confirm submission scope | Map the report and presentation objectives to screens and tests. Decide whether automated PR reviews, PR triage and the code context graph are submission features or future work. Align landing-page claims with that decision. |
| [ ] | 2. Establish a working baseline | Fix the frontend type errors in the root route and team page. Start the app from the documented setup and verify frontend and backend builds, GitHub sign-in and the dashboard. |
| [ ] | 3. Accounts and permissions | Persist preferences per GitHub account. Establish how a manager is appointed and enforce manager-only actions on the server alongside GitHub permissions. Verify a developer cannot grant themselves manager access by changing browser settings. |
| [ ] | 4. Verify repository collaboration | Exercise the existing creation and invitation flow with two consenting test accounts. Create a private repository, accept the invitation, push a commit and open a PR. Verify visibility for both accounts and handle duplicate names and failed invitations. Keep this repository for later tests. |
| [ ] | 5. Complete team analytics | Paginate the GitHub activity used for team and review metrics. Respect the selected period, handle rate limits and distinguish missing data from zero activity. Verify counts against known activity, including a test with more than 100 PRs. |
| [ ] | 6. Generate insights | Use dated repository evidence for daily, weekly and sprint summaries, risks, completed and pending work, and recommended actions. Define sprint dates. Wire up Regenerate. Show insufficient evidence when the data cannot support a forecast. |
| [ ] | 7. Implement reports and exports | Generate and persist reports per user with the selected repository, period and sections. Use the same snapshot for preview, CSV and PDF. Verify report history after signing in again, account isolation, and that both files open correctly. |
| [ ] | 8. Schedule exports | Use saved account preferences for frequency, timezone, format and destination. Verify daily, weekly and monthly scheduling with a test clock, including restart, retry and disable behavior. |
| [ ] | 9. Connect the voice assistant | Answer typed questions from the same analytics and insights, then add microphone transcription and spoken playback. Verify repository-specific answers and typed input when microphone access is denied. |
| [ ] | 10. Complete agreed landing-page features | If included in phase 1, implement and demonstrate automated PR reviews, PR triage and the code context graph using a real test PR. Track any deferred items explicitly as future work. |
| [ ] | 11. Submission rehearsal | From a fresh setup, demonstrate sign-in, repository creation, invitation acceptance, teammate activity, analytics, insights, voice and report export. Check failure cases, reconcile screenshots with the final app and record the results against the agreed objectives. |
