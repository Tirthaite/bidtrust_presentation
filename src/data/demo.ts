import type { EvidenceMeta } from './types'

/* ─────────────────────────────────────────────────────────────────────────
 * Input formats (Chapter 01 hover explanations + Chapter 04 playground).
 * All previews and outputs are ILLUSTRATIVE until recorded project outputs
 * are supplied. Replace `preview` / `extracted` with recorded data and set
 * `meta.category` to 'reported_prototype' when they are.
 * ──────────────────────────────────────────────────────────────────────── */

export type InputKind = 'pdf' | 'excel' | 'whatsapp' | 'voice' | 'scan' | 'tender'

export interface InputExample {
  kind: InputKind
  label: string
  /** One-line hover explanation for Chapter 01. */
  hover: string
  /** Processing path shown in Chapter 04. Model ids from models.ts. */
  path: { step: string; model?: string; owner: 'superlinked' | 'bidtrust' }[]
  language?: string
  previewTitle: string
  preview: string
  explanation: string
  extracted: Record<string, string | number | null>
  meta: EvidenceMeta
}

const ILLUSTRATIVE: EvidenceMeta = {
  sourceTitle: 'Presentation fixture built from the supplied scenario',
  category: 'illustrative',
  verification: 'pending_verification',
  limitations: [
    'Illustrative example, not a recorded system output.',
    'Replace with a recorded project output when available.',
  ],
}

export const inputs: InputExample[] = [
  {
    kind: 'pdf',
    label: 'PDF quotation',
    hover: 'Digital PDFs are parsed directly, then Qwen extracts supplier, item, quantity, price and GST.',
    path: [
      { step: 'PDF text extraction', owner: 'bidtrust' },
      { step: 'Structured extraction', model: 'qwen', owner: 'superlinked' },
      { step: 'Catalogue matching', model: 'bge-m3', owner: 'superlinked' },
      { step: 'Reranking', model: 'reranker', owner: 'superlinked' },
    ],
    previewTitle: 'Deccan_Quotation.pdf',
    preview:
      'QUOTATION — Deccan Electricals\nItem: 4 sq mm FRLS copper cable\nQty: 100 m   Rate: ₹112.00 / m\nSubtotal: ₹11,200.00\nGST @ 18%: ₹2,016.00\nTotal: ₹13,216.00\nValidity: 30 days',
    explanation: 'Text is read from the PDF. Qwen on Superlinked SIE turns it into fields. BGE-M3 and the reranker match the item to the catalogue.',
    extracted: { supplier: 'Deccan', item: '4 sq mm FRLS cable', quantity: 100, unit: 'm', unit_price_inr: 112, gst_pct: 18, total_inr: 13216 },
    meta: ILLUSTRATIVE,
  },
  {
    kind: 'excel',
    label: 'Excel sheet',
    hover: 'Spreadsheets are parsed locally in Python first. Only the parsed rows go on to extraction and matching.',
    path: [
      { step: 'Local spreadsheet parsing (Python)', owner: 'bidtrust' },
      { step: 'Normalization', owner: 'bidtrust' },
      { step: 'Catalogue matching', model: 'bge-m3', owner: 'superlinked' },
      { step: 'Reranking', model: 'reranker', owner: 'superlinked' },
    ],
    previewTitle: 'Konkan_rates.xlsx',
    preview: 'Item              | Qty | Unit | Rate\n4mm FR cable LS   | 100 | mtr  | 125\nGST               |     |      | 18%\nTotal (incl. GST) |     |      | 14,750',
    explanation: 'Spreadsheet parsing is local BidTrust code, not Superlinked. The parsed item name "4mm FR cable LS" is then matched semantically.',
    extracted: { supplier: 'Konkan', item: '4mm FR cable LS › 4 sq mm FRLS cable', quantity: 100, unit: 'm', unit_price_inr: 125, gst_pct: 18, total_inr: 14750 },
    meta: ILLUSTRATIVE,
  },
  {
    kind: 'whatsapp',
    label: 'WhatsApp message',
    hover: 'Chat messages are informal and mixed-language. Qwen extracts what is stated and flags what is ambiguous.',
    path: [
      { step: 'Message intake', owner: 'bidtrust' },
      { step: 'Safety review', model: 'guard', owner: 'superlinked' },
      { step: 'Structured extraction', model: 'qwen', owner: 'superlinked' },
      { step: 'Catalogue matching', model: 'bge-m3', owner: 'superlinked' },
    ],
    language: 'Hinglish',
    previewTitle: 'WhatsApp · Supplier',
    preview: 'Sir, 100 metres of 4 or 6 sq mm FRLS cable available hai.',
    explanation: 'The message names two possible sizes. BidTrust records the ambiguity instead of picking one, and the RFI Agent asks the supplier.',
    extracted: { supplier: 'Supplier (WhatsApp)', item: 'FRLS cable — 4 or 6 sq mm (ambiguous)', quantity: 100, unit: 'm', unit_price_inr: null, gst_pct: null, status: 'clarification_required' },
    meta: ILLUSTRATIVE,
  },
  {
    kind: 'voice',
    label: 'Voice note',
    hover: 'Whisper on Superlinked SIE transcribes the recording, then Qwen extracts the quotation fields.',
    path: [
      { step: 'Transcription', model: 'whisper', owner: 'superlinked' },
      { step: 'Structured extraction', model: 'qwen', owner: 'superlinked' },
      { step: 'Catalogue matching', model: 'bge-m3', owner: 'superlinked' },
    ],
    language: 'Hindi / Hinglish',
    previewTitle: 'voice_note_0412.ogg · 0:14',
    preview: '"Namaste sir, hum 100 metre 4 sq mm FRLS cable ₹85 per metre mein de sakte hain, GST alag se."',
    explanation: 'Whisper transcribes the Hinglish recording. Qwen pulls out quantity, size and rate, and notes that GST is quoted separately.',
    extracted: { supplier: 'Narmada', item: '4 sq mm FRLS cable', quantity: 100, unit: 'm', unit_price_inr: 85, gst_pct: 'extra (not stated)', total_inr: null },
    meta: {
      ...ILLUSTRATIVE,
      limitations: [...ILLUSTRATIVE.limitations, 'English, Hindi and Hinglish transcription support is pending verification against project test artifacts.'],
    },
  },
  {
    kind: 'scan',
    label: 'Scanned quotation',
    hover: 'LightOnOCR on Superlinked SIE reads scanned pages and photos that would otherwise be typed in by hand.',
    path: [
      { step: 'OCR', model: 'lightonocr', owner: 'superlinked' },
      { step: 'Structured extraction', model: 'qwen', owner: 'superlinked' },
      { step: 'Catalogue matching', model: 'bge-m3', owner: 'superlinked' },
      { step: 'Reranking', model: 'reranker', owner: 'superlinked' },
    ],
    previewTitle: 'scan_quote_page1.jpg',
    preview: '[stamped letterhead]\nFRLS Cu cable 4 sqmm ... 100 mtr\n@ Rs 112/- per mtr\nGST 18% extra\n[signature]',
    explanation: 'LightOnOCR detects text regions and returns the text. Qwen structures it and the matcher maps "FRLS Cu cable 4 sqmm" to the catalogue.',
    extracted: { supplier: 'Deccan', item: 'FRLS Cu cable 4 sqmm › 4 sq mm FRLS cable', quantity: 100, unit: 'm', unit_price_inr: 112, gst_pct: 18 },
    meta: ILLUSTRATIVE,
  },
  {
    kind: 'tender',
    label: 'Tender document',
    hover: 'Tenders are split into page-tagged passages and indexed with BGE-M3 so every requirement can be cited.',
    path: [
      { step: 'Chunking with page metadata', owner: 'bidtrust' },
      { step: 'Embedding', model: 'bge-m3', owner: 'superlinked' },
    ],
    previewTitle: 'Synthetic_Tender_60p.pdf',
    preview: '60 pages · requirements, eligibility, commercial terms',
    explanation: 'Each passage keeps its page number for citations.',
    extracted: {},
    meta: ILLUSTRATIVE,
  },
]

export const inputByKind = (k: InputKind) => inputs.find((i) => i.kind === k)!

/* ── Chapter 04: semantic matching examples (conceptual 2D positions) ── */
export const semanticPoints = [
  { id: 'cat', label: '4 sq mm FRLS cable', kind: 'catalogue' as const, x: 0.62, y: 0.42 },
  { id: 'cat6', label: '6 sq mm FRLS cable', kind: 'catalogue' as const, x: 0.74, y: 0.62 },
  { id: 'cat-pvc', label: '4 sq mm PVC cable', kind: 'catalogue' as const, x: 0.36, y: 0.7 },
  { id: 'cat-mcb', label: '32 A MCB', kind: 'catalogue' as const, x: 0.2, y: 0.22 },
  { id: 'q1', label: '4 sq mm FRLS wire', kind: 'query' as const, x: 0.08, y: 0.86, tx: 0.6, ty: 0.36 },
  { id: 'q2', label: '4mm flame-retardant cable', kind: 'query' as const, x: 0.92, y: 0.1, tx: 0.67, ty: 0.4 },
  { id: 'q3', label: 'FRLS Cu cable 4 sqmm', kind: 'query' as const, x: 0.9, y: 0.92, tx: 0.63, ty: 0.48 },
]

export const rerankCandidates = [
  { id: 'a', label: '4 sq mm PVC cable', before: 1, after: 3, score: 'low' },
  { id: 'b', label: '6 sq mm FRLS cable', before: 2, after: 2, score: 'medium' },
  { id: 'c', label: '4 sq mm FRLS cable', before: 3, after: 1, score: 'high' },
  { id: 'd', label: '4 sq mm FRLS armoured', before: 4, after: 4, score: 'low' },
]

/* ─────────────────────────────────────────────────────────────────────────
 * Chapter 06: controlled synthetic procurement scenario.
 * Supplier names, totals and statuses were supplied by the team.
 * ──────────────────────────────────────────────────────────────────────── */

export type SupplierStatus = 'held' | 'eligible' | 'recommended'

export interface ScenarioSupplier {
  name: 'Narmada' | 'Konkan' | 'Deccan'
  quoteInr: number
  status: SupplierStatus
  note: string
  reasonCode?: string
}

export const scenario = {
  tenderPages: 60,
  suppliers: [
    { name: 'Narmada', quoteInr: 10030, status: 'held', note: 'Mandatory procurement requirements were not satisfied.', reasonCode: 'mandatory_non_compliance' },
    { name: 'Konkan', quoteInr: 12744, status: 'eligible', note: 'Quotation revised following negotiation.' },
    { name: 'Deccan', quoteInr: 13216, status: 'recommended', note: 'Selected under the documented procurement policy.' },
  ] as ScenarioSupplier[],
  negotiation: {
    supplier: 'Konkan',
    initialInr: 14750,
    revisedInr: 12744,
    grossSavingInr: 2006,
    reductionPct: 13.6,
  },
  clarification: {
    supplierMessage: 'Sir, 100 metres of 4 or 6 sq mm FRLS cable available hai.',
    agentReply: 'Please confirm whether your quotation is for 4 sq mm or 6 sq mm cable.',
    options: ['4 sq mm', '6 sq mm'] as const,
  },
  meta: {
    sourceTitle: 'BidTrust AI controlled synthetic scenario (supplied by the team)',
    category: 'synthetic_scenario',
    verification: 'pending_verification',
    limitations: [
      'Controlled synthetic scenario, not a customer procurement.',
      'Agent execution states in the replay are conceptual, not execution logs.',
      'Certain end-to-end runs used cached inference.',
    ],
  } as EvidenceMeta,
}

/** Illustrative presentation schema. NOT the backend response contract. */
export const buildScenarioJson = (approved: boolean) => ({
  scenario_type: 'synthetic_demonstration',
  recommended_supplier: 'Deccan',
  recommended_quote_inr: 13216,
  suppliers: [
    { supplier: 'Narmada', quote_inr: 10030, status: 'held', reason: 'mandatory_non_compliance' },
    { supplier: 'Konkan', quote_inr: 12744, status: 'eligible' },
    { supplier: 'Deccan', quote_inr: 13216, status: 'recommended' },
  ],
  human_approval_required: true,
  approval_status: approved ? 'approved_simulated' : 'pending',
  financial_commitment: false,
})
