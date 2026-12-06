/**
 * Final submission links. Leave `url` undefined until the real link exists.
 * Entries without a URL render as a non-clickable "unavailable" state.
 */
export interface SubmissionLink {
  id: string
  label: string
  url?: string
  note?: string
}

export const submissionLinks: SubmissionLink[] = [
  { id: 'app', label: 'Live application' },
  { id: 'repo', label: 'Public GitHub repository' },
  { id: 'licence', label: 'Licence', note: 'MIT or Apache 2.0 required' },
  { id: 'docs', label: 'Technical documentation' },
  { id: 'video', label: 'Demo video' },
]
