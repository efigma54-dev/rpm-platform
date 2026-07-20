import { Doctor, TimeSlot } from '@/types'

// Mock Data
export const MOCK_DOCTORS: Doctor[] = [
  {
    id: 'd-001',
    name: 'Dr. Sarah Chen',
    specialty: 'Cardiology',
    experience: 15,
    hospital: 'MediPulse General Hospital',
    rating: 4.9,
    reviews: 342,
    consultationFee: 200,
    languages: ['English', 'Mandarin'],
    avatarUrl: 'https://i.pravatar.cc/150?u=sarah',
    bio: 'Board-certified cardiologist specializing in preventive cardiology and heart failure.'
  },
  {
    id: 'd-002',
    name: 'Dr. James Wilson',
    specialty: 'Neurology',
    experience: 12,
    hospital: 'City Medical Center',
    rating: 4.8,
    reviews: 189,
    consultationFee: 250,
    languages: ['English', 'Spanish'],
    avatarUrl: 'https://i.pravatar.cc/150?u=james',
    bio: 'Neurologist with a focus on movement disorders and neurodegenerative diseases.'
  },
  {
    id: 'd-003',
    name: 'Dr. Emily Parker',
    specialty: 'Dermatology',
    experience: 8,
    hospital: 'MediPulse Clinic West',
    rating: 4.7,
    reviews: 124,
    consultationFee: 150,
    languages: ['English', 'French'],
    avatarUrl: 'https://i.pravatar.cc/150?u=emily',
    bio: 'Specializes in medical and cosmetic dermatology.'
  },
  {
    id: 'd-004',
    name: 'Dr. Michael Chang',
    specialty: 'Orthopedics',
    experience: 20,
    hospital: 'MediPulse General Hospital',
    rating: 4.9,
    reviews: 512,
    consultationFee: 300,
    languages: ['English', 'Cantonese', 'Mandarin'],
    avatarUrl: 'https://i.pravatar.cc/150?u=michael',
    bio: 'Leading orthopedic surgeon specializing in sports medicine and joint replacement.'
  },
  {
    id: 'd-005',
    name: 'Dr. Olivia Martinez',
    specialty: 'Pediatrics',
    experience: 10,
    hospital: 'Children\'s Health Center',
    rating: 4.9,
    reviews: 420,
    consultationFee: 180,
    languages: ['English', 'Spanish'],
    avatarUrl: 'https://i.pravatar.cc/150?u=olivia',
    bio: 'Compassionate pediatrician dedicated to the health and well-being of infants.'
  },
  {
    id: 'd-006',
    name: 'Dr. Robert Smith',
    specialty: 'General Practice',
    experience: 25,
    hospital: 'MediPulse Clinic East',
    rating: 4.6,
    reviews: 850,
    consultationFee: 120,
    languages: ['English'],
    avatarUrl: 'https://i.pravatar.cc/150?u=robert',
    bio: 'Experienced family physician providing comprehensive care for patients of all ages.'
  }
]

function generateMockSlots(doctorId: string, baseDate: Date): TimeSlot[] {
  const slots: TimeSlot[] = []
  const times = ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM']
  
  for (let i = 0; i < 7; i++) {
    const d = new Date(baseDate)
    d.setDate(baseDate.getDate() + i)
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    
    const dateStr = d.toISOString().split('T')[0]
    
    times.forEach((time, index) => {
      const seed = doctorId.length + index + i;
      const isAvailable = seed % 3 !== 0;
      
      slots.push({
        id: `${doctorId}-${dateStr}-${time.replace(/[: ]/g, '')}`,
        date: dateStr,
        time,
        isAvailable
      })
    })
  }
  return slots
}

export const MockDoctorService = {
  async searchDoctors(query?: string, specialty?: string, hospital?: string): Promise<Doctor[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        let results = MOCK_DOCTORS
        if (query) {
          const q = query.toLowerCase()
          results = results.filter(d => 
            d.name.toLowerCase().includes(q) || 
            d.bio.toLowerCase().includes(q)
          )
        }
        if (specialty) {
          results = results.filter(d => d.specialty === specialty)
        }
        if (hospital) {
          results = results.filter(d => d.hospital === hospital)
        }
        resolve(results)
      }, 500)
    })
  },
  
  async getDoctorById(id: string): Promise<Doctor | null> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(MOCK_DOCTORS.find(d => d.id === id) || null)
      }, 300)
    })
  },
  
  async getAvailableSlots(doctorId: string, startDateStr?: string): Promise<TimeSlot[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const baseDate = startDateStr ? new Date(startDateStr) : new Date()
        resolve(generateMockSlots(doctorId, baseDate))
      }, 400)
    })
  },
  
  async getSpecialties(): Promise<string[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(Array.from(new Set(MOCK_DOCTORS.map(d => d.specialty))).sort())
      }, 200)
    })
  }
}
