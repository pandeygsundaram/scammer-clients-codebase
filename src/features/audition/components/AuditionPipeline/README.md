# Audition Pipeline

This folder is organized by responsibility without creating excessive files.

```text
AuditionPipeline/
├── AuditionPipeline.tsx       # Feature orchestration
├── index.ts                   # Public feature exports
├── api/
│   └── index.ts               # Pipeline API requests and payload mapping
├── domain/
│   ├── types.ts               # API and UI models
│   ├── constants.ts           # Status and display configuration
│   ├── forms.ts               # Workflow form models and defaults
│   └── application-utils.ts   # Pure normalization/formatting helpers
├── hooks/
│   └── useApplicationListing.ts
├── components/
│   ├── PipelineColumn.tsx
│   ├── ApplicationCard.tsx
│   ├── ApplicationDetailModal.tsx
│   ├── ListViewApplicationRow.tsx
│   └── pipeline/
│       ├── AuditionDateSummary.tsx
│       └── BufferTimeline.tsx
└── sections/
    ├── ChatPopup.tsx
    ├── PipelineHeader.tsx
    ├── PipelineStats.tsx
    ├── LocationFields.tsx
    ├── DateRangeFields.tsx
    ├── TimeRangeFields.tsx
    └── MessageNoteField.tsx
```

Import the feature through its public entry point:

```ts
import { AuditionPipeline } from "./AuditionPipeline";
```

All existing UI behavior, API payloads, drag/drop handling, filters, pagination,
chat, selection, status movement, and workflow forms remain unchanged.
