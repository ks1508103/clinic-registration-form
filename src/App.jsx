import { useState, useEffect } from 'react'
import './App.css'
import PatientManagement from './PatientManagement'
import ReportsAnalytics from './ReportsAnalytics'

const API_BASE =
  import.meta.env.VITE_API_BASE ||
  'https://karan-clinic-automation.app.n8n.cloud/webhook'
const REGISTRATION_URL = `${API_BASE}/patient-registration`
const SLOTS_URL = `${API_BASE}/available-slots`
const BOOK_URL = `${API_BASE}/book-appointment`
const APPOINTMENTS_URL = `${API_BASE}/appointments`
const CANCEL_URL = `${API_BASE}/cancel-appointment`
const DOCTOR_LOGIN_URL = `${API_BASE}/doctor-login`
const DOCTOR_REGISTER_URL = `${API_BASE}/doctor-register`
const APPROVED_DOCTORS_URL = `${API_BASE}/approved-doctors`
const DOCTOR_APPOINTMENTS_URL = `${API_BASE}/doctor-appointments`
const UPDATE_APPOINTMENT_URL = `${API_BASE}/update-appointment-status`

const DOCTORS = [
  { id: 'DR01', name: 'Dr. Priya Nair', specialty: 'General Physician' },
  { id: 'DR02', name: 'Dr. Rajesh Kulkarni', specialty: 'Cardiologist' },
  { id: 'DR03', name: 'Dr. Ananya Deshmukh', specialty: 'Dermatologist' },
]

const LANGUAGES = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हिंदी' },
  { code: 'mr', label: 'मराठी' },
]

const DOCTOR_STATUS_FILTERS = [
  'All',
  'Pending',
  'Confirmed',
  'Completed',
  'No-Show',
  'Cancelled',
]

const TRANSLATIONS = {
  en: {
    title: 'ClinicCare',
    subtitle: 'Patient Registration & Appointment Portal',
    heroEyebrow: 'ClinicCare • EN / हिंदी / मराठी',
    heroTitle: 'Calm, Fast Care & Zero Waiting-Room Chaos',
    heroSubtitle: 'Register once, pick live doctor time slots, and manage visits behind a protected portal.',
    heroCta: 'Book Appointment →',
    tileRegister: 'Patient Registration',
    tileBook: 'Live Slot Booking',
    tileAppointments: 'My Appointments',
    tileDoctor: 'Doctor Portal',
    railLabel: 'ClinicCare • Powai',
    tabRegister: 'Register Patient',
    tabBook: 'Book Appointment',
    tabAppointments: 'My Appointments',
    tabDoctor: 'Doctor Portal',
    tabPatients: 'Patients (Staff)',
    tabReports: 'Reports & Analytics',
    heading: 'Patient Registration',
    subheading: 'Please enter your details below.',
    nameLabel: 'Patient Full Name',
    namePlaceholder: 'Enter full name',
    phoneLabel: 'Phone Number',
    phonePlaceholder: '10-digit mobile number',
    phoneHint: 'Digits only, max 10 digits',
    emailLabel: 'Email Address',
    emailPlaceholder: 'name@example.com (optional)',
    ageLabel: 'Age',
    agePlaceholder: 'Age',
    genderLabel: 'Gender',
    genderPlaceholder: 'Select',
    male: 'Male',
    female: 'Female',
    other: 'Other',
    reasonLabel: 'Reason for Visit',
    reasonPlaceholder: 'Briefly describe symptoms or checkup reason',
    submit: 'Register Patient',
    submitting: 'Registering...',
    success: 'Patient registered successfully!',
    patientIdLabel: 'Patient ID',
    emailSentNote: 'Confirmation email sent.',
    emailSkippedNote: 'Registered without email (no confirmation email sent).',
    errorDefault: 'Registration failed. Please try again.',
    bookHeading: 'Book Appointment',
    bookSubheading: 'Select a doctor and date to load live available slots.',
    doctorLabel: 'Doctor',
    dateLabel: 'Appointment Date',
    slotsLabel: 'Available Time Slots',
    loadingSlots: 'Loading slots...',
    noSlots: 'No slots available for this date.',
    dr03Hint: 'If Dr. Ananya Deshmukh (DR03) shows no slots, verify DR03 schedule/sheet rows in n8n available-slots.',
    bookPatientIdLabel: 'Patient ID',
    bookPatientIdPlaceholder: 'e.g. PAT-20261222-9248',
    bookReasonPlaceholder: 'Reason for appointment',
    bookSubmit: 'Confirm Booking',
    booking: 'Booking...',
    bookingSuccess: 'Appointment confirmed!',
    appointmentIdLabel: 'Appointment ID',
    bookErrorDefault: 'Could not book appointment. Please try again.',
    selectSlotError: 'Please select a time slot first.',
    pastDateError: 'Past appointment dates are not allowed.',
    phoneError: 'Please enter a valid 10-digit phone number.',
    myHeading: 'My Appointments',
    mySubheading: 'Look up appointments by Patient ID and cancel if needed.',
    lookupBtn: 'Fetch Appointments',
    loadingAppts: 'Loading appointments...',
    noAppts: 'No appointments found for this Patient ID.',
    cancelBtn: 'Cancel Appointment',
    cancelling: 'Cancelling...',
    cancelledMsg: 'Appointment cancelled. Slot is now open again.',
    doctorLoginHeading: 'Doctor Portal Login',
    doctorLoginSubheading: 'Sign in with your approved doctor email and password.',
    doctorEmailPlaceholder: 'doctor@clinic.com',
    doctorPasswordLabel: 'Password',
    doctorPasswordPlaceholder: 'Enter password',
    doctorLoginBtn: 'Login',
    doctorLoggingIn: 'Logging in...',
    doctorRefreshBtn: 'Refresh',
    doctorLogoutBtn: 'Logout',
    doctorNoAppts: 'No appointments found for your account.',
    approveBtn: 'Approve',
    rejectBtn: 'Reject',
    completeBtn: 'Complete',
    noShowBtn: 'No-Show',
    updatingBtn: 'Updating...',
    loginRequiredTitle: 'Login Required',
    loginRequiredPatients: 'Please sign in via the Doctor Portal to access Patient Management.',
    loginRequiredReports: 'Please sign in via the Doctor Portal to view Reports & Analytics.',
    goToDoctorPortal: 'Go to Doctor Portal',
    hoursTitle: 'Clinic Hours',
    hoursLine1: 'Mon – Sat: 9:00 AM – 8:00 PM',
    hoursLine2: 'Sunday: By Appointment Only',
    privacyTitle: 'Patient Privacy',
    privacyLine: 'Medical records and analytics are restricted to authorized doctors via login.',
    footer: 'ClinicCare Patient Registration & Appointment System',
  },
  hi: {
    title: 'ClinicCare',
    subtitle: 'रोगी पंजीकरण और अपॉइंटमेंट पोर्टल',
    heroEyebrow: 'ClinicCare • EN / हिंदी / मराठी',
    heroTitle: 'शांत, तेज़ देखभाल और बिना भीड़ का इंतज़ार',
    heroSubtitle: 'एक बार पंजीकरण करें, उपलब्ध स्लॉट चुनें और सुरक्षित पोर्टल से मुलाक़ात प्रबंधित करें।',
    heroCta: 'अपॉइंटमेंट बुक करें →',
    tileRegister: 'रोगी पंजीकरण',
    tileBook: 'लाइव स्लॉट बुकिंग',
    tileAppointments: 'मेरे अपॉइंटमेंट',
    tileDoctor: 'डॉक्टर पोर्टल',
    railLabel: 'ClinicCare • पवई',
    tabRegister: 'रोगी पंजीकरण',
    tabBook: 'अपॉइंटमेंट बुक करें',
    tabAppointments: 'मेरे अपॉइंटमेंट',
    tabDoctor: 'डॉक्टर पोर्टल',
    tabPatients: 'रोगी प्रबंधन (स्टाफ)',
    tabReports: 'रिपोर्ट और विश्लेषण',
    heading: 'रोगी पंजीकरण',
    subheading: 'कृपया नीचे अपना विवरण दर्ज करें।',
    nameLabel: 'रोगी का पूरा नाम',
    namePlaceholder: 'पूरा नाम दर्ज करें',
    phoneLabel: 'फ़ोन नंबर',
    phonePlaceholder: '10 अंकों का नंबर',
    phoneHint: 'केवल अंक, अधिकतम 10 अंक',
    emailLabel: 'ईमेल पता',
    emailPlaceholder: 'name@example.com (वैकल्पिक)',
    ageLabel: 'आयु',
    agePlaceholder: 'आयु',
    genderLabel: 'लिंग',
    genderPlaceholder: 'चुनें',
    male: 'पुरुष',
    female: 'महिला',
    other: 'अन्य',
    reasonLabel: 'आने का कारण',
    reasonPlaceholder: 'लक्षण या जांच का कारण लिखें',
    submit: 'पंजीकरण करें',
    submitting: 'पंजीकरण हो रहा है...',
    success: 'रोगी का पंजीकरण सफलतापूर्वक हो गया!',
    patientIdLabel: 'रोगी आईडी',
    emailSentNote: 'पुष्टि ईमेल भेज दिया गया है।',
    emailSkippedNote: 'बिना ईमेल के पंजीकरण पूरा हुआ।',
    errorDefault: 'पंजीकरण विफल रहा। कृपया पुनः प्रयास करें।',
    bookHeading: 'अपॉइंटमेंट बुक करें',
    bookSubheading: 'उपलब्ध समय देखने के लिए डॉक्टर और तारीख चुनें।',
    doctorLabel: 'डॉक्टर',
    dateLabel: 'अपॉइंटमेंट की तारीख',
    slotsLabel: 'उपलब्ध समय स्लॉट',
    loadingSlots: 'स्लॉट लोड हो रहे हैं...',
    noSlots: 'इस तारीख के लिए कोई स्लॉट उपलब्ध नहीं है।',
    dr03Hint: 'यदि डॉ. अनन्या देशमुख (DR03) के स्लॉट नहीं दिख रहे हैं, तो n8n available-slots में DR03 का शेड्यूल जांचें।',
    bookPatientIdLabel: 'रोगी आईडी',
    bookPatientIdPlaceholder: 'जैसे PAT-20261222-9248',
    bookReasonPlaceholder: 'अपॉइंटमेंट का कारण',
    bookSubmit: 'बुकिंग पक्की करें',
    booking: 'बुक हो रहा है...',
    bookingSuccess: 'अपॉइंटमेंट पक्का हो गया!',
    appointmentIdLabel: 'अपॉइंटमेंट आईडी',
    bookErrorDefault: 'बुकिंग नहीं हो सकी। कृपया पुनः प्रयास करें।',
    selectSlotError: 'कृपया पहले समय स्लॉट चुनें।',
    pastDateError: 'पिछली तारीख का अपॉइंटमेंट बुक नहीं हो सकता।',
    phoneError: 'कृपया सही 10 अंकों का फ़ोन नंबर दर्ज करें।',
    myHeading: 'मेरे अपॉइंटमेंट',
    mySubheading: 'रोगी आईडी से अपॉइंटमेंट देखें या रद्द करें।',
    lookupBtn: 'अपॉइंटमेंट देखें',
    loadingAppts: 'अपॉइंटमेंट लोड हो रहे हैं...',
    noAppts: 'इस रोगी आईडी के लिए कोई अपॉइंटमेंट नहीं मिला।',
    cancelBtn: 'अपॉइंटमेंट रद्द करें',
    cancelling: 'रद्द हो रहा है...',
    cancelledMsg: 'अपॉइंटमेंट रद्द हो गया। स्लॉट फिर से उपलब्ध है।',
    doctorLoginHeading: 'डॉक्टर पोर्टल लॉगिन',
    doctorLoginSubheading: 'अपने स्वीकृत डॉक्टर ईमेल और पासवर्ड से लॉगिन करें।',
    doctorEmailPlaceholder: 'doctor@clinic.com',
    doctorPasswordLabel: 'पासवर्ड',
    doctorPasswordPlaceholder: 'पासवर्ड दर्ज करें',
    doctorLoginBtn: 'लॉगिन करें',
    doctorLoggingIn: 'लॉगिन हो रहा है...',
    doctorRefreshBtn: 'रिफ्रेश',
    doctorLogoutBtn: 'लॉगआउट',
    doctorNoAppts: 'आपके खाते के लिए कोई अपॉइंटमेंट नहीं मिला।',
    approveBtn: 'मंजूर करें',
    rejectBtn: 'अस्वीकार करें',
    completeBtn: 'पूर्ण करें',
    noShowBtn: 'नहीं आए',
    updatingBtn: 'अपडेट हो रहा है...',
    loginRequiredTitle: 'लॉगिन आवश्यक है',
    loginRequiredPatients: 'रोगी प्रबंधन देखने के लिए कृपया डॉक्टर पोर्टल से लॉगिन करें।',
    loginRequiredReports: 'रिपोर्ट और विश्लेषण देखने के लिए कृपया डॉक्टर पोर्टल से लॉगिन करें।',
    goToDoctorPortal: 'डॉक्टर पोर्टल पर जाएं',
    hoursTitle: 'क्लिनिक समय',
    hoursLine1: 'सोम – शनि: 9:00 AM – 8:00 PM',
    hoursLine2: 'रविवार: केवल अपॉइंटमेंट पर',
    privacyTitle: 'रोगी गोपनीयता',
    privacyLine: 'मेडिकल रिकॉर्ड और रिपोर्ट केवल लॉगिन किए हुए डॉक्टरों के लिए सुरक्षित हैं।',
    footer: 'ClinicCare रोगी पंजीकरण और अपॉइंटमेंट प्रणाली',
  },
  mr: {
    title: 'ClinicCare',
    subtitle: 'रुग्ण नोंदणी आणि अपॉइंटमेंट पोर्टल',
    heroEyebrow: 'ClinicCare • EN / हिंदी / मराठी',
    heroTitle: 'शांत, जलद उपचार आणि गर्दीशिवाय नियोजन',
    heroSubtitle: 'एकदा नोंदणी करा, उपलब्ध स्लॉट निवडा आणि सुरक्षित पोर्टलवरून भेटी व्यवस्थापित करा.',
    heroCta: 'अपॉइंटमेंट बुक करा →',
    tileRegister: 'रुग्ण नोंदणी',
    tileBook: 'लाइव्ह स्लॉट बुकिंग',
    tileAppointments: 'माझ्या अपॉइंटमेंट्स',
    tileDoctor: 'डॉक्टर पोर्टल',
    railLabel: 'ClinicCare • पवई',
    tabRegister: 'रुग्ण नोंदणी',
    tabBook: 'अपॉइंटमेंट बुक करा',
    tabAppointments: 'माझ्या अपॉइंटमेंट्स',
    tabDoctor: 'डॉक्टर पोर्टल',
    tabPatients: 'रुग्ण व्यवस्थापन (स्टाफ)',
    tabReports: 'अहवाल आणि विश्लेषण',
    heading: 'रुग्ण नोंदणी',
    subheading: 'कृपया खाली तुमचा तपशील भरा.',
    nameLabel: 'रुग्णाचे पूर्ण नाव',
    namePlaceholder: 'पूर्ण नाव प्रविष्ट करा',
    phoneLabel: 'फोन नंबर',
    phonePlaceholder: '10 अंकी नंबर',
    phoneHint: 'फक्त अंक, कमाल 10 अंक',
    emailLabel: 'ईमेल पत्ता',
    emailPlaceholder: 'name@example.com (पर्यायी)',
    ageLabel: 'वय',
    agePlaceholder: 'वय',
    genderLabel: 'लिंग',
    genderPlaceholder: 'निवडा',
    male: 'पुरुष',
    female: 'स्त्री',
    other: 'इतर',
    reasonLabel: 'भेटीचे कारण',
    reasonPlaceholder: 'तपासणी किंवा लक्षणांचे कारण लिहा',
    submit: 'नोंदणी करा',
    submitting: 'नोंदणी सुरू आहे...',
    success: 'रुग्णाची नोंदणी यशस्वीरित्या झाली!',
    patientIdLabel: 'रुग्ण आयडी',
    emailSentNote: 'पुष्टी ईमेल पाठवला आहे.',
    emailSkippedNote: 'ईमेलशिवाय नोंदणी पूर्ण झाली.',
    errorDefault: 'नोंदणी अयशस्वी झाली. कृपया पुन्हा प्रयत्न करा.',
    bookHeading: 'अपॉइंटमेंट बुक करा',
    bookSubheading: 'उपलब्ध वेळा पाहण्यासाठी डॉक्टर आणि तारीख निवडा.',
    doctorLabel: 'डॉक्टर',
    dateLabel: 'अपॉइंटमेंट तारीख',
    slotsLabel: 'उपलब्ध वेळ स्लॉट्स',
    loadingSlots: 'स्लॉट्स लोड होत आहेत...',
    noSlots: 'या तारखेसाठी स्लॉट उपलब्ध नाहीत.',
    dr03Hint: 'डॉ. अनन्या देशमुख (DR03) चे स्लॉट दिसत नसल्यास n8n available-slots मध्ये DR03 तपासा.',
    bookPatientIdLabel: 'रुग्ण आयडी',
    bookPatientIdPlaceholder: 'उदा. PAT-20261222-9248',
    bookReasonPlaceholder: 'अपॉइंटमेंटचे कारण',
    bookSubmit: 'बुकिंग निश्चित करा',
    booking: 'बुक होत आहे...',
    bookingSuccess: 'अपॉइंटमेंट निश्चित झाली!',
    appointmentIdLabel: 'अपॉइंटमेंट आयडी',
    bookErrorDefault: 'बुकिंग होऊ शकली नाही. कृपया पुन्हा प्रयत्न करा.',
    selectSlotError: 'कृपया आधी वेळ स्लॉट निवडा.',
    pastDateError: 'मागील तारखेची अपॉइंटमेंट बुक करता येत नाही.',
    phoneError: 'कृपया वैध 10 अंकी फोन नंबर प्रविष्ट करा.',
    myHeading: 'माझ्या अपॉइंटमेंट्स',
    mySubheading: 'रुग्ण आयडीवरून अपॉइंटमेंट पहा किंवा रद्द करा.',
    lookupBtn: 'अपॉइंटमेंट्स पहा',
    loadingAppts: 'अपॉइंटमेंट्स लोड होत आहेत...',
    noAppts: 'या रुग्ण आयडीसाठी अपॉइंटमेंट आढळली नाही.',
    cancelBtn: 'अपॉइंटमेंट रद्द करा',
    cancelling: 'रद्द होत आहे...',
    cancelledMsg: 'अपॉइंटमेंट रद्द झाली. स्लॉट पुन्हा उपलब्ध आहे.',
    doctorLoginHeading: 'डॉक्टर पोर्टल लॉगिन',
    doctorLoginSubheading: 'तुमच्या मंजूर डॉक्टर ईमेल आणि पासवर्डने लॉगिन करा.',
    doctorEmailPlaceholder: 'doctor@clinic.com',
    doctorPasswordLabel: 'पासवर्ड',
    doctorPasswordPlaceholder: 'पासवर्ड प्रविष्ट करा',
    doctorLoginBtn: 'लॉगिन करा',
    doctorLoggingIn: 'लॉगिन सुरू आहे...',
    doctorRefreshBtn: 'रिफ्रेश',
    doctorLogoutBtn: 'लॉगआउट',
    doctorNoAppts: 'तुमच्या खात्यासाठी अपॉइंटमेंट आढळली नाही.',
    approveBtn: 'मंजूर करा',
    rejectBtn: 'नाकारा',
    completeBtn: 'पूर्ण करा',
    noShowBtn: 'गैरहजर',
    updatingBtn: 'अपडेट होत आहे...',
    loginRequiredTitle: 'लॉगिन आवश्यक आहे',
    loginRequiredPatients: 'रुग्ण व्यवस्थापन पाहण्यासाठी कृपया डॉक्टर पोर्टलमधून लॉगिन करा.',
    loginRequiredReports: 'अहवाल आणि विश्लेषण पाहण्यासाठी कृपया डॉक्टर पोर्टलमधून लॉगिन करा.',
    goToDoctorPortal: 'डॉक्टर पोर्टलवर जा',
    hoursTitle: 'क्लिनिक वेळा',
    hoursLine1: 'सोम – शनि: 9:00 AM – 8:00 PM',
    hoursLine2: 'रविवार: केवळ अपॉइंटमेंटनुसार',
    privacyTitle: 'रुग्ण गोपनीयता',
    privacyLine: 'वैद्यकीय नोंदी आणि अहवाल केवळ लॉगिन केलेल्या डॉक्टरांसाठी सुरक्षित आहेत.',
    footer: 'ClinicCare रुग्ण नोंदणी आणि अपॉइंटमेंट प्रणाली',
  },
}

const getTodayIso = () => {
  const d = new Date()
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const getTomorrowIso = () => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const parseApiBody = async (res) => {
  const text = await res.text()
  if (!text) return {}
  try {
    const parsed = JSON.parse(text)
    return Array.isArray(parsed) ? parsed[0] : parsed
  } catch {
    return { success: false, message: text }
  }
}

function App() {
  const [lang, setLang] = useState('en')
  const t = TRANSLATIONS[lang]
  const [activeTab, setActiveTab] = useState('register')

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    age: '',
    gender: '',
    reason: '',
  })
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(null)

  const [doctors, setDoctors] = useState(DOCTORS)
  const [bookingForm, setBookingForm] = useState({
    patientId: '',
    patientName: '',
    phone: '',
    doctorId: 'DR01',
    date: getTomorrowIso(),
    time: '',
    reason: '',
  })
  const [slots, setSlots] = useState([])
  const [doctorSchedule, setDoctorSchedule] = useState(null)
  const [slotsError, setSlotsError] = useState('')
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingStatus, setBookingStatus] = useState(null)

  const [lookupPatientId, setLookupPatientId] = useState('')
  const [appointments, setAppointments] = useState([])
  const [apptsLoading, setApptsLoading] = useState(false)
  const [apptMessage, setApptMessage] = useState(null)
  const [cancellingId, setCancellingId] = useState('')

  // Doctor Portal states
  const [doctorSession, setDoctorSession] = useState(null)
  const [docAuthMode, setDocAuthMode] = useState('login')
  const [docEmail, setDocEmail] = useState('')
  const [docPassword, setDocPassword] = useState('')
  const [docError, setDocError] = useState('')
  const [docSuccess, setDocSuccess] = useState('')
  const [docLoading, setDocLoading] = useState(false)
  const [docAppointments, setDocAppointments] = useState([])
  const [docStatusFilter, setDocStatusFilter] = useState('All')
  const [updatingAptId, setUpdatingAptId] = useState('')
  const [docRegForm, setDocRegForm] = useState({
    doctorName: '',
    specialty: 'General Physician',
    email: '',
    password: '',
    workingDays: 'Mon,Tue,Wed,Thu,Fri',
    startTime: '09:00',
    endTime: '17:00',
    slotDuration: '30',
    breakTime: '13:00-14:00',
  })

  const filteredDocAppointments =
    docStatusFilter === 'All'
      ? docAppointments
      : docAppointments.filter(
          (apt) => (apt.status || '').toLowerCase() === docStatusFilter.toLowerCase()
        )

  const scrollToWorkspace = (tab) => {
    setActiveTab(tab)
    const el = document.getElementById('clinic-workspace')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name === 'phone') {
      setFormData((prev) => ({ ...prev, phone: value.replace(/\D/g, '').slice(0, 10) }))
      return
    }
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus(null)
    setLoading(true)

    const hadEmail = Boolean(formData.email.trim())
    const submittedName = formData.name.trim()

    try {
      const response = await fetch(REGISTRATION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      const data = await parseApiBody(response)

      if (!response.ok || data?.success === false) {
        const errorText = Array.isArray(data?.errors) && data.errors.length
          ? data.errors.join(', ')
          : data?.message || t.errorDefault
        throw new Error(errorText)
      }

      const createdId = data?.patientId || ''
      setStatus({
        type: 'success',
        text: data?.message || t.success,
        patientId: createdId,
        name: data?.name || submittedName,
        note: hadEmail ? t.emailSentNote : t.emailSkippedNote,
      })

      if (createdId) {
        setBookingForm((prev) => ({
          ...prev,
          patientId: createdId,
          patientName: submittedName,
          phone: formData.phone,
        }))
        setLookupPatientId(createdId)
      }

      setFormData({ name: '', phone: '', email: '', age: '', gender: '', reason: '' })
    } catch (error) {
      setStatus({ type: 'error', text: error.message || t.errorDefault })
    } finally {
      setLoading(false)
    }
  }

  const fetchSlots = async (doctorId, date) => {
    if (!doctorId || !date) return
    setSlotsLoading(true)
    setSlotsError('')
    try {
      const url = `${SLOTS_URL}?doctorId=${encodeURIComponent(doctorId)}&date=${encodeURIComponent(date)}`
      const res = await fetch(url)
      const payload = await parseApiBody(res)
      if (!res.ok || payload?.success === false) {
        throw new Error(payload?.error || payload?.message || `HTTP ${res.status}`)
      }
      const available = Array.isArray(payload?.availableSlots) ? payload.availableSlots : []
      setSlots(available)
      setDoctorSchedule({
        workingDays: payload?.workingDays || '',
        startTime: payload?.startTime || '',
        endTime: payload?.endTime || '',
        breakTime: payload?.breakTime || '',
        message: payload?.message || '',
      })
      setBookingForm((prev) => ({
        ...prev,
        time: available.includes(prev.time) ? prev.time : available[0] || '',
      }))
    } catch (err) {
      setSlots([])
      setDoctorSchedule(null)
      setSlotsError(err.message || t.noSlots)
    } finally {
      setSlotsLoading(false)
    }
  }

  useEffect(() => {
    const loadApprovedDoctors = async () => {
      try {
        const res = await fetch(APPROVED_DOCTORS_URL)
        const payload = await parseApiBody(res)
        if (res.ok && payload?.success && Array.isArray(payload.doctors) && payload.doctors.length > 0) {
          setDoctors(payload.doctors)
        }
      } catch {
        // Keeps fallback DOCTORS list if request fails
      }
    }
    loadApprovedDoctors()
  }, [])

  useEffect(() => {
    if (activeTab === 'book') {
      fetchSlots(bookingForm.doctorId, bookingForm.date)
    }
  }, [activeTab, bookingForm.doctorId, bookingForm.date])

  const handleBookSubmit = async (e) => {
    e.preventDefault()
    setBookingStatus(null)

    if (bookingForm.date < getTodayIso()) {
      setBookingStatus({ type: 'error', text: t.pastDateError })
      return
    }

    if (!/^[0-9]{10}$/.test(bookingForm.phone.trim())) {
      setBookingStatus({ type: 'error', text: t.phoneError })
      return
    }

    if (!bookingForm.time) {
      setBookingStatus({ type: 'error', text: t.selectSlotError })
      return
    }

    setBookingLoading(true)
    const bookedDoctor = bookingForm.doctorId
    const bookedDate = bookingForm.date

    try {
      const payload = {
        patientId: bookingForm.patientId.trim(),
        patientName: bookingForm.patientName.trim(),
        phone: bookingForm.phone.trim(),
        doctorId: bookedDoctor,
        date: bookedDate,
        time: bookingForm.time,
        reason: bookingForm.reason.trim(),
      }

      const res = await fetch(BOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await parseApiBody(res)

      if (!res.ok || data?.success === false) {
        throw new Error(data?.error || data?.message || t.bookErrorDefault)
      }

      const apptId = data?.appointmentId || data?.id || ''
      setBookingStatus({
        type: 'success',
        text: data?.message || t.bookingSuccess,
        appointmentId: apptId,
      })
      if (payload.patientId) {
        setLookupPatientId(payload.patientId)
      }
      setBookingForm((prev) => ({ ...prev, time: '', reason: '' }))
      await fetchSlots(bookedDoctor, bookedDate)
    } catch (err) {
      setBookingStatus({ type: 'error', text: err.message || t.bookErrorDefault })
    } finally {
      setBookingLoading(false)
    }
  }

  const fetchAppointments = async (pid = lookupPatientId) => {
    const trimmed = pid.trim()
    if (!trimmed) return
    setApptsLoading(true)
    setApptMessage(null)

    try {
      const url = `${APPOINTMENTS_URL}?patientId=${encodeURIComponent(trimmed)}`
      const res = await fetch(url)
      const text = await res.text()
      const raw = text ? JSON.parse(text) : {}
      const payload = Array.isArray(raw) ? raw[0] : raw

      if (!res.ok || payload?.success === false) {
        throw new Error(payload?.error || payload?.message || `HTTP ${res.status}`)
      }

      const list = Array.isArray(payload?.appointments)
        ? payload.appointments
        : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(raw)
            ? raw
            : []

      setAppointments(list)
      if (list.length === 0) {
        setApptMessage({ type: 'error', text: t.noAppts })
      }
    } catch (err) {
      setAppointments([])
      setApptMessage({ type: 'error', text: err.message || 'Failed to load appointments.' })
    } finally {
      setApptsLoading(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'appointments' && lookupPatientId.trim()) {
      fetchAppointments(lookupPatientId)
    }
  }, [activeTab])

  const handleCancel = async (appointmentId) => {
    setCancellingId(appointmentId)
    setApptMessage(null)
    try {
      const res = await fetch(CANCEL_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appointmentId,
          patientId: lookupPatientId.trim(),
        }),
      })
      const data = await parseApiBody(res)
      if (!res.ok || data?.success === false) {
        throw new Error(data?.error || data?.message || 'Cancellation failed.')
      }
      setApptMessage({ type: 'success', text: t.cancelledMsg })
      await fetchAppointments(lookupPatientId)
    } catch (err) {
      setApptMessage({ type: 'error', text: err.message })
    } finally {
      setCancellingId('')
    }
  }

  const fetchDoctorAppointments = async (doctorId) => {
    if (!doctorId) return
    setDocLoading(true)
    setDocError('')
    try {
      const res = await fetch(
        `${DOCTOR_APPOINTMENTS_URL}?doctorId=${encodeURIComponent(doctorId)}`
      )
      const data = await parseApiBody(res)
      if (!res.ok || data?.success === false) {
        throw new Error(data?.error || data?.message || `HTTP ${res.status}`)
      }
      setDocAppointments(Array.isArray(data?.appointments) ? data.appointments : [])
    } catch (err) {
      setDocError(err.message || 'Failed to load doctor appointments.')
    } finally {
      setDocLoading(false)
    }
  }

  const handleDoctorLogin = async (e) => {
    e.preventDefault()
    setDocError('')
    setDocSuccess('')
    setDocLoading(true)
    try {
      const res = await fetch(DOCTOR_LOGIN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: docEmail.trim(), password: docPassword }),
      })
      const data = await parseApiBody(res)
      if (!res.ok || data?.success === false) {
        throw new Error(data?.error || data?.message || 'Login failed.')
      }
      setDoctorSession(data)
      setDocPassword('')
      setDocStatusFilter('All')
      await fetchDoctorAppointments(data.doctorId)
    } catch (err) {
      setDocError(err.message || 'Unable to reach server. Check if workflow is published.')
    } finally {
      setDocLoading(false)
    }
  }

  const handleDoctorRegister = async (e) => {
    e.preventDefault()
    setDocError('')
    setDocSuccess('')
    setDocLoading(true)
    try {
      const res = await fetch(DOCTOR_REGISTER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(docRegForm),
      })
      const data = await parseApiBody(res)
      if (!res.ok || data?.success === false) {
        throw new Error(data?.error || data?.message || 'Registration failed.')
      }
      setDocSuccess(
        data?.message || `Registered as ${data?.doctorId || 'new doctor'}! Wait for admin approval before logging in.`
      )
      setDocRegForm({
        doctorName: '',
        specialty: 'General Physician',
        email: '',
        password: '',
        workingDays: 'Mon,Tue,Wed,Thu,Fri',
        startTime: '09:00',
        endTime: '17:00',
        slotDuration: '30',
        breakTime: '13:00-14:00',
      })
    } catch (err) {
      setDocError(err.message || 'Unable to register doctor. Check if workflow is published.')
    } finally {
      setDocLoading(false)
    }
  }

  const updateAppointmentStatus = async (appointmentId, newStatus) => {
    setUpdatingAptId(appointmentId)
    setDocError('')
    try {
      const res = await fetch(UPDATE_APPOINTMENT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appointmentId, status: newStatus }),
      })
      const data = await parseApiBody(res)
      if (!res.ok || data?.success === false) {
        throw new Error(data?.error || data?.message || 'Could not update status.')
      }
      setDocAppointments((prev) =>
        prev.map((apt) =>
          apt.appointmentId === appointmentId ? { ...apt, status: newStatus } : apt
        )
      )
    } catch (err) {
      setDocError(err.message || 'Could not update status. Please try again.')
    } finally {
      setUpdatingAptId('')
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header__inner">
          <div className="brand">
            <div className="brand__badge" aria-hidden="true">+</div>
            <div>
              <h1>{t.title}</h1>
              <p>{t.subtitle}</p>
            </div>
          </div>

          <div className="lang-switch" role="group" aria-label="Language selector">
            {LANGUAGES.map((item) => (
              <button
                key={item.code}
                type="button"
                className={`lang-switch__btn ${lang === item.code ? 'is-active' : ''}`}
                onClick={() => setLang(item.code)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="hero__inner">
          <span className="hero__eyebrow">{t.heroEyebrow}</span>
          <h2>{t.heroTitle}</h2>
          <p>{t.heroSubtitle}</p>
          <button
            type="button"
            className="hero__cta"
            onClick={() => scrollToWorkspace('book')}
          >
            {t.heroCta}
          </button>
        </div>
      </section>

      <div className="feature-strip" aria-label="Quick clinic sections">
        <button type="button" className="feature-tile" onClick={() => scrollToWorkspace('register')}>
          {t.tileRegister}
        </button>
        <button type="button" className="feature-tile" onClick={() => scrollToWorkspace('book')}>
          {t.tileBook}
        </button>
        <button type="button" className="feature-tile" onClick={() => scrollToWorkspace('appointments')}>
          {t.tileAppointments}
        </button>
        <button type="button" className="feature-tile" onClick={() => scrollToWorkspace('doctor')}>
          {t.tileDoctor}
        </button>
      </div>

      <div id="clinic-workspace" className="workspace">
        <aside className="rail" aria-hidden="true">{t.railLabel}</aside>

        <main className="container">
          <div className="tabs" role="tablist">
            <button
              type="button"
              role="tab"
              className={`submit-btn ${activeTab === 'register' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('register')}
            >
              {t.tabRegister}
            </button>
            <button
              type="button"
              role="tab"
              className={`submit-btn ${activeTab === 'book' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('book')}
            >
              {t.tabBook}
            </button>
            <button
              type="button"
              role="tab"
              className={`submit-btn ${activeTab === 'appointments' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('appointments')}
            >
              {t.tabAppointments}
            </button>
            <button
              type="button"
              role="tab"
              className={`submit-btn ${activeTab === 'doctor' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('doctor')}
            >
              {t.tabDoctor}
            </button>

            {doctorSession && (
              <>
                <button
                  type="button"
                  role="tab"
                  className={`submit-btn ${activeTab === 'patients' ? 'is-active' : ''}`}
                  onClick={() => setActiveTab('patients')}
                >
                  {t.tabPatients}
                </button>
                <button
                  type="button"
                  role="tab"
                  className={`submit-btn ${activeTab === 'reports' ? 'is-active' : ''}`}
                  onClick={() => setActiveTab('reports')}
                >
                  {t.tabReports}
                </button>
              </>
            )}
          </div>

          {activeTab === 'register' && (
            <section className="card">
              <div className="form-heading">
                <h2>{t.heading}</h2>
                <p>{t.subheading}</p>
              </div>

              <form onSubmit={handleSubmit} className="form">
                <div className="field">
                  <label htmlFor="name">{t.nameLabel}</label>
                  <input
                    id="name"
                    type="text"
                    name="name"
                    placeholder={t.namePlaceholder}
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="field-row">
                  <div className="field">
                    <label htmlFor="phone">{t.phoneLabel}</label>
                    <input
                      id="phone"
                      type="tel"
                      name="phone"
                      placeholder={t.phonePlaceholder}
                      pattern="[0-9]{10}"
                      maxLength={10}
                      inputMode="numeric"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                    <span className="field__hint">
                      {t.phoneHint} ({formData.phone.length}/10)
                    </span>
                  </div>

                  <div className="field">
                    <label htmlFor="email">{t.emailLabel}</label>
                    <input
                      id="email"
                      type="email"
                      name="email"
                      placeholder={t.emailPlaceholder}
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="field-row">
                  <div className="field">
                    <label htmlFor="age">{t.ageLabel}</label>
                    <input
                      id="age"
                      type="number"
                      name="age"
                      placeholder={t.agePlaceholder}
                      min="1"
                      max="120"
                      value={formData.age}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="gender">{t.genderLabel}</label>
                    <select
                      id="gender"
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      required
                    >
                      <option value="">{t.genderPlaceholder}</option>
                      <option value="Male">{t.male}</option>
                      <option value="Female">{t.female}</option>
                      <option value="Other">{t.other}</option>
                    </select>
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="reason">{t.reasonLabel}</label>
                  <textarea
                    id="reason"
                    name="reason"
                    rows={3}
                    placeholder={t.reasonPlaceholder}
                    value={formData.reason}
                    onChange={handleChange}
                    required
                  />
                </div>

                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? t.submitting : t.submit}
                </button>

                {status && (
                  <div
                    role="status"
                    className={`status ${status.type === 'success' ? 'status--success' : 'status--error'}`}
                  >
                    <div><strong>{status.text}</strong></div>
                    {status.type === 'success' && status.patientId && (
                      <div>{t.patientIdLabel}: <strong>{status.patientId}</strong></div>
                    )}
                    {status.type === 'success' && status.note && (
                      <div>{status.note}</div>
                    )}
                  </div>
                )}
              </form>
            </section>
          )}

          {activeTab === 'book' && (
            <section className="card">
              <div className="form-heading">
                <h2>{t.bookHeading}</h2>
                <p>{t.bookSubheading}</p>
              </div>

              <form onSubmit={handleBookSubmit} className="form">
                <div className="field-row">
                  <div className="field">
                    <label htmlFor="book-doctor">{t.doctorLabel}</label>
                    <select
                      id="book-doctor"
                      value={bookingForm.doctorId}
                      onChange={(e) => setBookingForm((p) => ({ ...p, doctorId: e.target.value }))}
                    >
                      {doctors.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.specialty})
                        </option>
                      ))}
                    </select>
                    {doctorSchedule?.workingDays && (
                      <span className="field__hint">
                        <strong>Days:</strong> {doctorSchedule.workingDays} |{' '}
                        <strong>Timings:</strong> {doctorSchedule.startTime} – {doctorSchedule.endTime}
                        {doctorSchedule.breakTime ? ` (Break: ${doctorSchedule.breakTime})` : ''}
                      </span>
                    )}
                  </div>

                  <div className="field">
                    <label htmlFor="book-date">{t.dateLabel}</label>
                    <input
                      id="book-date"
                      type="date"
                      min={getTodayIso()}
                      value={bookingForm.date}
                      onChange={(e) => setBookingForm((p) => ({ ...p, date: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="field">
                  <label>{t.slotsLabel}</label>
                  {slotsLoading ? (
                    <p>{t.loadingSlots}</p>
                  ) : slotsError ? (
                    <p className="status status--error">{slotsError}</p>
                  ) : slots.length === 0 ? (
                    <div>
                      <p>{doctorSchedule?.message || t.noSlots}</p>
                      {bookingForm.doctorId === 'DR03' && (
                        <p className="field__hint">{t.dr03Hint}</p>
                      )}
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {slots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          className={`lang-switch__btn ${bookingForm.time === slot ? 'is-active' : ''}`}
                          onClick={() => setBookingForm((p) => ({ ...p, time: slot }))}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="field-row">
                  <div className="field">
                    <label htmlFor="book-pid">{t.bookPatientIdLabel}</label>
                    <input
                      id="book-pid"
                      type="text"
                      placeholder={t.bookPatientIdPlaceholder}
                      value={bookingForm.patientId}
                      onChange={(e) => setBookingForm((p) => ({ ...p, patientId: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="book-name">{t.nameLabel}</label>
                    <input
                      id="book-name"
                      type="text"
                      placeholder={t.namePlaceholder}
                      value={bookingForm.patientName}
                      onChange={(e) => setBookingForm((p) => ({ ...p, patientName: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="book-phone">{t.phoneLabel}</label>
                  <input
                    id="book-phone"
                    type="tel"
                    placeholder={t.phonePlaceholder}
                    pattern="[0-9]{10}"
                    maxLength={10}
                    inputMode="numeric"
                    value={bookingForm.phone}
                    onChange={(e) =>
                      setBookingForm((p) => ({
                        ...p,
                        phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                      }))
                    }
                    required
                  />
                  <span className="field__hint">
                    {t.phoneHint} ({bookingForm.phone.length}/10)
                  </span>
                </div>

                <div className="field">
                  <label htmlFor="book-reason">{t.reasonLabel}</label>
                  <input
                    id="book-reason"
                    type="text"
                    placeholder={t.bookReasonPlaceholder}
                    value={bookingForm.reason}
                    onChange={(e) => setBookingForm((p) => ({ ...p, reason: e.target.value }))}
                    required
                  />
                </div>

                <button type="submit" className="submit-btn" disabled={bookingLoading || !bookingForm.time}>
                  {bookingLoading ? t.booking : t.bookSubmit}
                </button>

                {bookingStatus && (
                  <div
                    role="status"
                    className={`status ${bookingStatus.type === 'success' ? 'status--success' : 'status--error'}`}
                  >
                    <div><strong>{bookingStatus.text}</strong></div>
                    {bookingStatus.appointmentId && (
                      <div>{t.appointmentIdLabel}: <strong>{bookingStatus.appointmentId}</strong></div>
                    )}
                  </div>
                )}
              </form>
            </section>
          )}

          {activeTab === 'appointments' && (
            <section className="card">
              <div className="form-heading">
                <h2>{t.myHeading}</h2>
                <p>{t.mySubheading}</p>
              </div>

              <div className="field-row" style={{ marginBottom: '16px' }}>
                <div className="field">
                  <label htmlFor="lookup-pid">{t.bookPatientIdLabel}</label>
                  <input
                    id="lookup-pid"
                    type="text"
                    placeholder={t.bookPatientIdPlaceholder}
                    value={lookupPatientId}
                    onChange={(e) => setLookupPatientId(e.target.value)}
                  />
                </div>
                <div className="field" style={{ alignSelf: 'flex-end' }}>
                  <button
                    type="button"
                    className="submit-btn"
                    onClick={() => fetchAppointments(lookupPatientId)}
                    disabled={apptsLoading || !lookupPatientId.trim()}
                  >
                    {apptsLoading ? t.loadingAppts : t.lookupBtn}
                  </button>
                </div>
              </div>

              {apptMessage && (
                <div
                  role="status"
                  className={`status ${apptMessage.type === 'success' ? 'status--success' : 'status--error'}`}
                  style={{ marginBottom: '12px' }}
                >
                  {apptMessage.text}
                </div>
              )}

              {appointments.length === 0 && !apptsLoading ? (
                <p>{t.noAppts}</p>
              ) : (
                <div style={{ display: 'grid', gap: '10px' }}>
                  {appointments.map((apt, idx) => {
                    const apptId = apt.appointmentId || apt.id || `apt-${idx}`
                    return (
                      <div
                        key={apptId}
                        style={{
                          border: '1px solid var(--border)',
                          borderRadius: '10px',
                          padding: '12px',
                          background: '#ffffff',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '12px',
                        }}
                      >
                        <div>
                          <div><strong>{apptId}</strong> — {apt.doctorName}</div>
                          <div>{apt.date} at {apt.time} | {apt.reason}</div>
                          <div>Status: <strong>{apt.status}</strong></div>
                        </div>
                        {apt.status !== 'Cancelled' && apt.status !== 'Completed' && (
                          <button
                            type="button"
                            className="lang-switch__btn"
                            disabled={cancellingId === apptId}
                            onClick={() => handleCancel(apptId)}
                          >
                            {cancellingId === apptId ? t.cancelling : t.cancelBtn}
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          )}

          {activeTab === 'doctor' && (
            <section className="card">
              {!doctorSession ? (
                <>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                    <button
                      type="button"
                      className={`submit-btn ${docAuthMode === 'login' ? 'is-active' : ''}`}
                      onClick={() => {
                        setDocAuthMode('login')
                        setDocError('')
                        setDocSuccess('')
                      }}
                    >
                      Doctor Login
                    </button>
                    <button
                      type="button"
                      className={`submit-btn ${docAuthMode === 'register' ? 'is-active' : ''}`}
                      onClick={() => {
                        setDocAuthMode('register')
                        setDocError('')
                        setDocSuccess('')
                      }}
                    >
                      Doctor Register
                    </button>
                  </div>

                  {docAuthMode === 'login' ? (
                    <>
                      <div className="form-heading">
                        <h2>{t.doctorLoginHeading}</h2>
                        <p>{t.doctorLoginSubheading}</p>
                      </div>

                      <form onSubmit={handleDoctorLogin} className="form">
                        <div className="field">
                          <label htmlFor="doc-email">{t.emailLabel}</label>
                          <input
                            id="doc-email"
                            type="email"
                            placeholder={t.doctorEmailPlaceholder}
                            value={docEmail}
                            onChange={(e) => setDocEmail(e.target.value)}
                            required
                          />
                        </div>

                        <div className="field">
                          <label htmlFor="doc-password">{t.doctorPasswordLabel}</label>
                          <input
                            id="doc-password"
                            type="password"
                            placeholder={t.doctorPasswordPlaceholder}
                            value={docPassword}
                            onChange={(e) => setDocPassword(e.target.value)}
                            required
                          />
                        </div>

                        {docError && (
                          <div role="status" className="status status--error">
                            {docError}
                          </div>
                        )}

                        <button type="submit" className="submit-btn" disabled={docLoading}>
                          {docLoading ? t.doctorLoggingIn : t.doctorLoginBtn}
                        </button>
                      </form>
                    </>
                  ) : (
                    <>
                      <div className="form-heading">
                        <h2>Doctor Registration</h2>
                        <p>Register your account. Admin will approve it in Google Sheets before you can log in.</p>
                      </div>

                      <form onSubmit={handleDoctorRegister} className="form">
                        <div className="field-row">
                          <div className="field">
                            <label htmlFor="doc-reg-name">Doctor Full Name</label>
                            <input
                              id="doc-reg-name"
                              type="text"
                              placeholder="e.g. Dr. Sneha Patil"
                              value={docRegForm.doctorName}
                              onChange={(e) => setDocRegForm((p) => ({ ...p, doctorName: e.target.value }))}
                              required
                            />
                          </div>
                          <div className="field">
                            <label htmlFor="doc-reg-specialty">Specialty</label>
                            <input
                              id="doc-reg-specialty"
                              type="text"
                              placeholder="e.g. Pediatrician"
                              value={docRegForm.specialty}
                              onChange={(e) => setDocRegForm((p) => ({ ...p, specialty: e.target.value }))}
                              required
                            />
                          </div>
                        </div>

                        <div className="field-row">
                          <div className="field">
                            <label htmlFor="doc-reg-email">Email Address</label>
                            <input
                              id="doc-reg-email"
                              type="email"
                              placeholder="doctor@clinic.com"
                              value={docRegForm.email}
                              onChange={(e) => setDocRegForm((p) => ({ ...p, email: e.target.value }))}
                              required
                            />
                          </div>
                          <div className="field">
                            <label htmlFor="doc-reg-password">Password</label>
                            <input
                              id="doc-reg-password"
                              type="password"
                              placeholder="Create a password"
                              value={docRegForm.password}
                              onChange={(e) => setDocRegForm((p) => ({ ...p, password: e.target.value }))}
                              required
                            />
                          </div>
                        </div>

                        <div className="field">
                          <label htmlFor="doc-reg-days">Working Days</label>
                          <input
                            id="doc-reg-days"
                            type="text"
                            placeholder="Mon,Tue,Wed,Thu,Fri"
                            value={docRegForm.workingDays}
                            onChange={(e) => setDocRegForm((p) => ({ ...p, workingDays: e.target.value }))}
                            required
                          />
                        </div>

                        <div className="field-row">
                          <div className="field">
                            <label htmlFor="doc-reg-start">Start Time</label>
                            <input
                              id="doc-reg-start"
                              type="time"
                              value={docRegForm.startTime}
                              onChange={(e) => setDocRegForm((p) => ({ ...p, startTime: e.target.value }))}
                              required
                            />
                          </div>
                          <div className="field">
                            <label htmlFor="doc-reg-end">End Time</label>
                            <input
                              id="doc-reg-end"
                              type="time"
                              value={docRegForm.endTime}
                              onChange={(e) => setDocRegForm((p) => ({ ...p, endTime: e.target.value }))}
                              required
                            />
                          </div>
                        </div>

                        <div className="field-row">
                          <div className="field">
                            <label htmlFor="doc-reg-duration">Slot Duration (mins)</label>
                            <input
                              id="doc-reg-duration"
                              type="number"
                              min="10"
                              max="120"
                              value={docRegForm.slotDuration}
                              onChange={(e) => setDocRegForm((p) => ({ ...p, slotDuration: e.target.value }))}
                              required
                            />
                          </div>
                          <div className="field">
                            <label htmlFor="doc-reg-break">Break Time</label>
                            <input
                              id="doc-reg-break"
                              type="text"
                              placeholder="13:00-14:00"
                              value={docRegForm.breakTime}
                              onChange={(e) => setDocRegForm((p) => ({ ...p, breakTime: e.target.value }))}
                            />
                          </div>
                        </div>

                        {docError && (
                          <div role="status" className="status status--error">
                            {docError}
                          </div>
                        )}
                        {docSuccess && (
                          <div role="status" className="status status--success">
                            {docSuccess}
                          </div>
                        )}

                        <button type="submit" className="submit-btn" disabled={docLoading}>
                          {docLoading ? 'Registering...' : 'Register Doctor'}
                        </button>
                      </form>
                    </>
                  )}
                </>
              ) : (
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '12px',
                      marginBottom: '16px',
                    }}
                  >
                    <div className="form-heading" style={{ marginBottom: 0, borderBottom: 0, paddingBottom: 0 }}>
                      <h2>{doctorSession.doctorName}</h2>
                      <p>
                        {doctorSession.specialty} ({doctorSession.doctorId})
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        className="lang-switch__btn"
                        onClick={() => fetchDoctorAppointments(doctorSession.doctorId)}
                        disabled={docLoading}
                      >
                        {t.doctorRefreshBtn}
                      </button>
                      <button
                        type="button"
                        className="lang-switch__btn"
                        onClick={() => {
                          setDoctorSession(null)
                          setDocAppointments([])
                          setDocError('')
                          setActiveTab('doctor')
                        }}
                      >
                        {t.doctorLogoutBtn}
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
                    {DOCTOR_STATUS_FILTERS.map((statusName) => (
                      <button
                        key={statusName}
                        type="button"
                        className={`lang-switch__btn ${docStatusFilter === statusName ? 'is-active' : ''}`}
                        onClick={() => setDocStatusFilter(statusName)}
                      >
                        {statusName}
                      </button>
                    ))}
                  </div>

                  {docError && (
                    <div role="status" className="status status--error" style={{ marginBottom: '12px' }}>
                      {docError}
                    </div>
                  )}

                  {docLoading ? (
                    <p>{t.loadingAppts}</p>
                  ) : filteredDocAppointments.length === 0 ? (
                    <p>{t.doctorNoAppts}</p>
                  ) : (
                    <div style={{ display: 'grid', gap: '10px' }}>
                      {filteredDocAppointments.map((apt) => (
                        <div
                          key={apt.appointmentId}
                          style={{
                            border: '1px solid var(--border)',
                            borderRadius: '10px',
                            padding: '12px',
                            background: '#ffffff',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '12px',
                          }}
                        >
                          <div>
                            <div>
                              <strong>{apt.patientName || apt.patientId}</strong> ({apt.appointmentId})
                            </div>
                            <div>
                              {apt.date} at {apt.time} | Phone: {apt.phone || 'N/A'}
                            </div>
                            {apt.reason && <div>{apt.reason}</div>}
                            <div>
                              Status: <strong>{apt.status}</strong>
                            </div>
                          </div>

                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className="lang-switch__btn"
                              disabled={updatingAptId === apt.appointmentId}
                              onClick={() => updateAppointmentStatus(apt.appointmentId, 'Confirmed')}
                            >
                              {updatingAptId === apt.appointmentId ? t.updatingBtn : t.approveBtn}
                            </button>
                            <button
                              type="button"
                              className="lang-switch__btn"
                              disabled={updatingAptId === apt.appointmentId}
                              onClick={() => updateAppointmentStatus(apt.appointmentId, 'Rejected')}
                            >
                              {t.rejectBtn}
                            </button>
                            <button
                              type="button"
                              className="lang-switch__btn"
                              disabled={updatingAptId === apt.appointmentId}
                              onClick={() => updateAppointmentStatus(apt.appointmentId, 'Completed')}
                            >
                              {t.completeBtn}
                            </button>
                            <button
                              type="button"
                              className="lang-switch__btn"
                              disabled={updatingAptId === apt.appointmentId}
                              onClick={() => updateAppointmentStatus(apt.appointmentId, 'No-Show')}
                            >
                              {t.noShowBtn}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {activeTab === 'patients' && (
            <section className="card">
              {doctorSession ? (
                <PatientManagement />
              ) : (
                <div className="form-heading">
                  <h2>{t.loginRequiredTitle}</h2>
                  <p>{t.loginRequiredPatients}</p>
                  <button
                    type="button"
                    className="submit-btn"
                    style={{ maxWidth: '240px', marginTop: '14px' }}
                    onClick={() => setActiveTab('doctor')}
                  >
                    {t.goToDoctorPortal}
                  </button>
                </div>
              )}
            </section>
          )}

          {activeTab === 'reports' && (
            <section className="card">
              {doctorSession ? (
                <ReportsAnalytics />
              ) : (
                <div className="form-heading">
                  <h2>{t.loginRequiredTitle}</h2>
                  <p>{t.loginRequiredReports}</p>
                  <button
                    type="button"
                    className="submit-btn"
                    style={{ maxWidth: '240px', marginTop: '14px' }}
                    onClick={() => setActiveTab('doctor')}
                  >
                    {t.goToDoctorPortal}
                  </button>
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      <footer className="footer">
        <div className="footer__inner">
          <div>
            <h4 className="footer__title">{t.title}</h4>
            <p className="footer__text">{t.subtitle}</p>
          </div>
          <div>
            <h4 className="footer__title">{t.hoursTitle}</h4>
            <p className="footer__text">{t.hoursLine1}</p>
            <p className="footer__text">{t.hoursLine2}</p>
          </div>
          <div>
            <h4 className="footer__title">{t.privacyTitle}</h4>
            <p className="footer__text">{t.privacyLine}</p>
          </div>
        </div>
        <div className="footer__bottom">
          © {new Date().getFullYear()} {t.footer}
        </div>
      </footer>
    </div>
  )
}

export default App