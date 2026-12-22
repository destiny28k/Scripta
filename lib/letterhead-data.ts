export const PRODUCT_NAME = 'Prescripta'
export const VENDOR_NAME = 'Tatva Creative'

export type SubmissionStatus = 'New' | 'Reviewed'

export type PaperSize = 'A4' | 'A5'
export const PAPER_SIZES: { id: PaperSize; mm: string; note: string }[] = [
  { id: 'A4', mm: '210 × 297 mm', note: 'Full page' },
  { id: 'A5', mm: '148 × 210 mm', note: 'Half page' },
]

export type MedicalRep = {
  id: string
  name: string
  phone: string
  region: string
  token: string
  active: boolean
  createdAt: string
  submissions?: number
}

export type DoctorSubmission = {
  id: string
  doctor: string
  degree: string
  specialization: string
  registration: string
  clinic: string
  address: string
  city: string
  state: string
  pin: string
  phone: string
  mrId: string
  mrName: string
  date: string
  status: SubmissionStatus
  pads: number
  sheetsPerPad: number
  filesQty?: number
  paperSize?: PaperSize
  logo?: string
  instructions?: string
  letterheadFile?: string
  design?: string
  timings?: string
  fileUrl?: string
}

export const specialties = ['Cardiology', 'Dentistry', 'Dermatology', 'Endocrinology', 'ENT', 'Gastroenterology', 'General Medicine', 'General Surgery', 'Gynaecology', 'Nephrology', 'Neurology', 'Neurosurgery', 'Oncology', 'Ophthalmology', 'Orthopaedics', 'Paediatrics', 'Psychiatry', 'Pulmonology', 'Urology', 'Other']
export const degrees = ['MBBS', 'MBBS, MD', 'MBBS, MS', 'MBBS, DNB', 'MBBS, DM', 'BDS', 'BAMS', 'BHMS', 'Other']
export const indianStates = ['Andhra Pradesh', 'Assam', 'Bihar', 'Delhi', 'Gujarat', 'Haryana', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal']
