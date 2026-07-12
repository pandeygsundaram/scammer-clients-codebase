# Audition pipeline refactor — complete file set

Copy this folder while preserving the directories:

```text
AuditionPipeline.tsx
PipelineColumn.tsx
ApplicationCard.tsx
ApplicationDetailModal.tsx
ListViewApplicationRow.tsx
api.ts
application-utils.ts
constants.ts
forms.ts
types.ts
components/
  AuditionDateSummary.tsx
  BufferTimeline.tsx
hooks/
  useApplicationListing.ts
sections/
  PipelineHeader.tsx
  PipelineStats.tsx
```

## Preserved behavior

- role dropdown and All Roles listing
- backend search, sorting and quick filters
- pagination and deduplication
- drag/drop and status changes
- compact and maximized list views
- multi-card selection and bulk move
- callback schedule dialog/API
- rejection message dialog/API
- payment negotiation and installment/full-payment payloads
- shooting details and confirmation-message payloads
- buffer timeline and extend-timeline dialog/API
- application detail modal

## Important placement

The relative imports assume all root files are in the same pipeline directory, with `components`, `hooks`, and `sections` as direct child folders.
