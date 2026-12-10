export const PRODUCT_NAME = 'Prescripta'
export const VENDOR_NAME = 'Tatva Creative'

export type SubmissionStatus = 'New' | 'Reviewed'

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
  instructions?: string
  letterheadFile?: string
  design?: string
  timings?: string
  fileUrl?: string
}

export const specialties = ['Cardiology', 'Dermatology', 'ENT', 'General Medicine', 'Gynaecology', 'Neurology', 'Orthopaedics', 'Paediatrics', 'Psychiatry', 'Other']
export const degrees = ['MBBS', 'MBBS, MD', 'MBBS, MS', 'MBBS, DNB', 'MBBS, DM', 'BDS', 'BAMS', 'BHMS', 'Other']
export const indianStates = ['Andhra Pradesh', 'Assam', 'Bihar', 'Delhi', 'Gujarat', 'Haryana', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal']
