// db.js - Mock Relational Data Layer with LocalStorage Persistence for OdontoSystem

const STORAGE_KEY = 'odontosystem_db_v1';

// Initial Seed Data
const INITIAL_DATA = {
  currentUser: {
    id: 'pat-1',
    name: 'Carlos Gómez',
    email: 'carlos.gomez@gmail.com',
    role: 'patient', // 'patient' or 'doctor'
    phone: '+57 310 456 7890',
    identificationId: '10293847',
    birthDate: '1990-05-14',
    gender: 'Masculino'
  },
  
  doctors: [
    {
      id: 'doc-1',
      name: 'Dr. Alejandro Morales',
      specialty: 'Implantología & Cirugía Oral',
      licenseNumber: 'MP-84920',
      email: 'amorales@odontosystem.com',
      color: '#3B82F6',
      bio: 'Especialista con más de 12 años de experiencia en rehabilitación oral e implantes dentales avanzados.'
    },
    {
      id: 'doc-2',
      name: 'Dra. Sofía Ramírez',
      specialty: 'Ortodoncia & Estética Dental',
      licenseNumber: 'MP-91042',
      email: 'sramirez@odontosystem.com',
      color: '#EC4899',
      bio: 'Experta en ortodoncia invisible Invisalign, diseño de sonrisa y blanqueamientos estéticos.'
    },
    {
      id: 'doc-3',
      name: 'Dr. Carlos Mendoza',
      specialty: 'Endodoncia & Odontología General',
      licenseNumber: 'MP-73194',
      email: 'cmendoza@odontosystem.com',
      color: '#10B981',
      bio: 'Especialista en tratamiento microscópico de conductos y conservación dental.'
    }
  ],

  services: [
    {
      id: 'srv-1',
      name: 'Evaluación Odontológica General',
      category: 'Diagnóstico',
      durationMin: 30,
      price: 35.00,
      description: 'Revisión clínica completa con diagnóstico de salud oral, evaluación de encías y plan de tratamiento personalizado.',
      icon: 'stethoscope'
    },
    {
      id: 'srv-2',
      name: 'Limpieza Dental Profunda (Profilaxis + Ultrasonido)',
      category: 'Higiene',
      durationMin: 45,
      price: 60.00,
      description: 'Remoción de sarro calcificado y placa bacteriana mediante cavitador ultrasónico y pulido coronario.',
      icon: 'sparkles'
    },
    {
      id: 'srv-3',
      name: 'Ortodoncia - Valoración e Instalación Brackets',
      category: 'Ortodoncia',
      durationMin: 60,
      price: 450.00,
      description: 'Estudio cefalométrico, moldes e instalación de aparatología ortodóntica fija estética o metálica.',
      icon: 'smile'
    },
    {
      id: 'srv-4',
      name: 'Endodoncia (Tratamiento de Conducto)',
      category: 'Endodoncia',
      durationMin: 90,
      price: 180.00,
      description: 'Eliminación del tejido pulpar infectado del diente, limpieza, desinfección y sellado hermético.',
      icon: 'activity'
    },
    {
      id: 'srv-5',
      name: 'Implante Dental de Titanio',
      category: 'Cirugía',
      durationMin: 90,
      price: 650.00,
      description: 'Colocación quirúrgica de raíz artificial de titanio biocompatible de alta integración ósea.',
      icon: 'shield-check'
    },
    {
      id: 'srv-6',
      name: 'Blanqueamiento Dental LED',
      category: 'Estética',
      durationMin: 60,
      price: 140.00,
      description: 'Aclaramiento de tonos mediante gel blanqueador fotoactivado por luz LED en 1 sola sesión.',
      icon: 'sun'
    },
    {
      id: 'srv-7',
      name: 'Extracción Dental Simple / Quirúrgica',
      category: 'Cirugía',
      durationMin: 45,
      price: 75.00,
      description: 'Exodoncia sin dolor bajo anestesia local con preservación de alvéolo o sutura estética.',
      icon: 'scissors'
    },
    {
      id: 'srv-8',
      name: 'Obturación / Resina Estética (Resina Fotocurada)',
      category: 'Restauración',
      durationMin: 45,
      price: 50.00,
      description: 'Restauración del diente afectado por caries utilizando resinas compuestas del mismo tono natural.',
      icon: 'layers'
    }
  ],

  patients: [
    {
      id: 'pat-1',
      name: 'Carlos Gómez',
      email: 'carlos.gomez@gmail.com',
      phone: '+57 310 456 7890',
      identificationId: '10293847',
      birthDate: '1990-05-14',
      gender: 'Masculino',
      address: 'Calle 100 #15-34, Bogotá',
      medicalBackground: {
        allergies: ['Penicilina'],
        systemicDiseases: ['Hipertensión Arterial Leve'],
        medications: ['Enalapril 10mg'],
        bloodType: 'O+',
        emergencyContact: 'María Gómez (+57 312 999 8877)'
      }
    },
    {
      id: 'pat-2',
      name: 'María Rodríguez',
      email: 'maria.rodriguez@hotmail.com',
      phone: '+57 315 890 1234',
      identificationId: '98765432',
      birthDate: '1985-11-22',
      gender: 'Femenino',
      address: 'Carrera 7 #45-12, Bogotá',
      medicalBackground: {
        allergies: ['Ninguna'],
        systemicDiseases: ['Ninguna'],
        medications: ['Ninguno'],
        bloodType: 'A+',
        emergencyContact: 'Pedro Rodríguez (+57 318 444 3322)'
      }
    },
    {
      id: 'pat-3',
      name: 'Juan Pérez',
      email: 'juan.perez@yahoo.com',
      phone: '+57 320 112 2334',
      identificationId: '45678912',
      birthDate: '1998-03-08',
      gender: 'Masculino',
      address: 'Av. Suba #115-20, Bogotá',
      medicalBackground: {
        allergies: ['Aspirina', 'AINEs'],
        systemicDiseases: ['Asma Bronquial'],
        medications: ['Salbutamol Inhalador'],
        bloodType: 'B+',
        emergencyContact: 'Luisa Pérez (+57 301 777 5544)'
      }
    },
    {
      id: 'pat-4',
      name: 'Ana Martínez',
      email: 'ana.martinez@gmail.com',
      phone: '+57 300 998 7766',
      identificationId: '85296374',
      birthDate: '1992-09-30',
      gender: 'Femenino',
      address: 'Calle 140 #9-40, Bogotá',
      medicalBackground: {
        allergies: ['Látex'],
        systemicDiseases: ['Hipotiroidismo'],
        medications: ['Levotiroxina 50mcg'],
        bloodType: 'O-',
        emergencyContact: 'Javier Martínez (+57 311 222 1100)'
      }
    }
  ],

  appointments: [
    {
      id: 'apt-101',
      patientId: 'pat-1',
      patientName: 'Carlos Gómez',
      patientPhone: '+57 310 456 7890',
      doctorId: 'doc-1',
      doctorName: 'Dr. Alejandro Morales',
      serviceId: 'srv-5',
      serviceName: 'Implante Dental de Titanio',
      date: '2026-07-22',
      time: '09:00',
      status: 'confirmed', // pending, confirmed, completed, cancelled
      chiefComplaint: 'Evaluación previa y colocación de implante en molar inferior derecho (Diente 46).',
      createdAt: '2026-07-15T10:30:00Z'
    },
    {
      id: 'apt-102',
      patientId: 'pat-1',
      patientName: 'Carlos Gómez',
      patientPhone: '+57 310 456 7890',
      doctorId: 'doc-3',
      doctorName: 'Dr. Carlos Mendoza',
      serviceId: 'srv-2',
      serviceName: 'Limpieza Dental Profunda (Profilaxis + Ultrasonido)',
      date: '2026-06-10',
      time: '14:30',
      status: 'completed',
      chiefComplaint: 'Limpieza de rutina y eliminación de sarro.',
      createdAt: '2026-06-01T09:15:00Z'
    },
    {
      id: 'apt-103',
      patientId: 'pat-2',
      patientName: 'María Rodríguez',
      patientPhone: '+57 315 890 1234',
      doctorId: 'doc-2',
      doctorName: 'Dra. Sofía Ramírez',
      serviceId: 'srv-3',
      serviceName: 'Ortodoncia - Valoración e Instalación Brackets',
      date: '2026-07-21',
      time: '11:00',
      status: 'pending',
      chiefComplaint: 'Deseo corregir apiñamiento en incisivos superiores.',
      createdAt: '2026-07-19T16:20:00Z'
    },
    {
      id: 'apt-104',
      patientId: 'pat-3',
      patientName: 'Juan Pérez',
      patientPhone: '+57 320 112 2334',
      doctorId: 'doc-3',
      doctorName: 'Dr. Carlos Mendoza',
      serviceId: 'srv-4',
      serviceName: 'Endodoncia (Tratamiento de Conducto)',
      date: '2026-07-20',
      time: '16:00',
      status: 'completed',
      chiefComplaint: 'Dolor punzante e hipersensibilidad al frío en premolar superior.',
      createdAt: '2026-07-18T08:45:00Z'
    },
    {
      id: 'apt-105',
      patientId: 'pat-4',
      patientName: 'Ana Martínez',
      patientPhone: '+57 300 998 7766',
      doctorId: 'doc-2',
      doctorName: 'Dra. Sofía Ramírez',
      serviceId: 'srv-6',
      serviceName: 'Blanqueamiento Dental LED',
      date: '2026-07-25',
      time: '10:00',
      status: 'confirmed',
      chiefComplaint: 'Aclaramiento estético antes de evento familiar.',
      createdAt: '2026-07-17T11:00:00Z'
    }
  ],

  clinicalRecords: [
    {
      id: 'rec-1',
      patientId: 'pat-1',
      doctorId: 'doc-3',
      doctorName: 'Dr. Carlos Mendoza',
      date: '2026-06-10',
      diagnosis: 'Gingivitis marginal inducida por placa en zona anteroinferior. Caries oclusal de grado I en Diente 16.',
      treatmentApplied: 'Detartraje ultrasonico supra y subgingival, pulido con pasta profiláctica. Obturación con resina fotocurada en Diente 16.',
      prescriptions: 'Enjuague bucal con Clorhexidina 0.12% por 7 días. Hilo dental diario.',
      observations: 'Paciente tolera bien el procedimiento. Se sugiere valorar reemplazo de pieza 46 mediante implante.',
      nextRecommendations: 'Cita de seguimiento en 1 mes para valoración con implantología.',
      cost: 110.00
    },
    {
      id: 'rec-2',
      patientId: 'pat-3',
      doctorId: 'doc-3',
      doctorName: 'Dr. Carlos Mendoza',
      date: '2026-07-20',
      diagnosis: 'Pulpitis irreversible sintomática en pieza 24 (Premolar superior izquierdo).',
      treatmentApplied: 'Pulpectomía, preparación biomecánica de conductos radiculares y obturación con gutapercha y cemento sellador.',
      prescriptions: 'Amoxicilina 500mg c/8h por 7 días. Ibuprofeno 400mg c/8h por 3 días si hay dolor.',
      observations: 'Se realiza radiografía periapical de control con longitud de trabajo adecuada.',
      nextRecommendations: 'Reconstrucción de corona definitiva con perno en 10 días.',
      cost: 180.00
    }
  ],

  // Odontogram Data: Mapping tooth number (FDI System 11-48) -> conditions
  odontogram: {
    'pat-1': {
      16: { condition: 'restored', notes: 'Obturación resina oclusal 10/06/2026' },
      21: { condition: 'healthy', notes: '' },
      36: { condition: 'missing', notes: 'Exodoncia antigua previa' },
      46: { condition: 'cavity', notes: 'Caries profunda oclusodistal. Candidato a Implante' }
    },
    'pat-2': {
      11: { condition: 'healthy', notes: '' },
      21: { condition: 'healthy', notes: '' },
      24: { condition: 'cavity', notes: 'Caries mesial leve' }
    },
    'pat-3': {
      24: { condition: 'endodontics', notes: 'Tratamiento de conducto realizado 20/07/2026' },
      47: { condition: 'restored', notes: 'Resina amalgamada' }
    },
    'pat-4': {
      12: { condition: 'crown', notes: 'Corona porcelana pura' },
      36: { condition: 'implant', notes: 'Implante integrado 2025' }
    }
  },

  blockedSchedule: [
    { doctorId: 'doc-1', date: '2026-07-24', reason: 'Congreso de Cirugía Oral' }
  ]
};

// Data Store Class
class OdontoDB {
  constructor() {
    this.init();
  }

  init() {
    if (!localStorage.getItem(STORAGE_KEY)) {
      this.saveAll(INITIAL_DATA);
    }
  }

  getAll() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || INITIAL_DATA;
    } catch (e) {
      console.error('Error loading database from LocalStorage:', e);
      return INITIAL_DATA;
    }
  }

  saveAll(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  // --- Users & Roles ---
  getCurrentUser() {
    const data = this.getAll();
    if (!data.currentUser) {
      data.currentUser = {
        id: 'pat-1',
        name: 'Carlos Gómez',
        email: 'carlos.gomez@gmail.com',
        role: 'patient',
        phone: '0991234567',
        identificationId: '10293847'
      };
      this.saveAll(data);
    }
    return data.currentUser;
  }

  setCurrentRole(role) {
    const data = this.getAll();
    data.currentUser.role = role;
    if (role === 'patient') {
      data.currentUser.id = 'pat-1';
      data.currentUser.name = 'Carlos Gómez';
    } else {
      data.currentUser.id = 'doc-1';
      data.currentUser.name = 'Dr. Alejandro Morales';
    }
    this.saveAll(data);
    return data.currentUser;
  }

  // --- Services CRUD ---
  getServices() {
    return this.getAll().services;
  }

  addService(serviceData) {
    const data = this.getAll();
    const newSrv = {
      id: `srv-${Date.now()}`,
      name: serviceData.name,
      category: serviceData.category || 'Odontología',
      durationMin: parseInt(serviceData.durationMin) || 30,
      price: parseFloat(serviceData.price) || 0.0,
      description: serviceData.description || 'Tratamiento odontológico profesional',
      icon: 'stethoscope'
    };
    data.services.push(newSrv);
    this.saveAll(data);
    return newSrv;
  }

  deleteService(serviceId) {
    const data = this.getAll();
    data.services = data.services.filter(s => s.id !== serviceId);
    this.saveAll(data);
    return true;
  }

  // --- Doctors CRUD ---
  getDoctors() {
    return this.getAll().doctors;
  }

  addDoctor(doctorData) {
    const data = this.getAll();
    const newDoc = {
      id: `doc-${Date.now()}`,
      name: doctorData.name,
      specialty: doctorData.specialty || 'Odontología General',
      licenseNumber: doctorData.licenseNumber || `MP-${Math.floor(10000 + Math.random() * 90000)}`,
      email: doctorData.email || '',
      color: doctorData.color || '#3B82F6',
      bio: doctorData.bio || 'Profesional de OdontoSystem'
    };
    data.doctors.push(newDoc);
    this.saveAll(data);
    return newDoc;
  }

  deleteDoctor(doctorId) {
    const data = this.getAll();
    data.doctors = data.doctors.filter(d => d.id !== doctorId);
    this.saveAll(data);
    return true;
  }

  // --- Appointments ---
  getAppointments() {
    return this.getAll().appointments;
  }

  getAppointmentsByPatient(patientId) {
    return this.getAppointments().filter(apt => apt.patientId === patientId);
  }

  // --- Schedule Availability & Conflict Blocking ---
  isSlotAvailable(doctorId, date, time) {
    const data = this.getAll();
    
    // 1. Check full-day schedule blocks
    const dayBlock = data.blockedSchedule.find(b => 
      b.date === date && (!b.doctorId || b.doctorId === doctorId)
    );
    if (dayBlock) {
      return { 
        available: false, 
        reason: `El médico o la clínica tiene la agenda bloqueada para la fecha ${date} (${dayBlock.reason || 'No disponible'}).` 
      };
    }

    // 2. Check existing appointments for clash at same date and time
    const clash = data.appointments.find(apt => {
      const isSameDoctor = doctorId ? apt.doctorId === doctorId : true;
      const isSameSlot = apt.date === date && apt.time === time;
      const isActiveStatus = apt.status === 'confirmed' || apt.status === 'pending';
      return isSameDoctor && isSameSlot && isActiveStatus;
    });

    if (clash) {
      return { 
        available: false, 
        reason: `El profesional seleccionado ya tiene una cita reservada el ${date} a las ${time}. Por favor selecciona otro horario o doctor.`,
        clashingAppointment: clash 
      };
    }

    return { available: true };
  }

  getDoctorOccupiedSlots(doctorId, date) {
    const data = this.getAll();
    const dayBlock = data.blockedSchedule.find(b => 
      b.date === date && (!b.doctorId || b.doctorId === doctorId)
    );

    const activeApts = data.appointments.filter(apt => {
      const isSameDoctor = doctorId ? apt.doctorId === doctorId : true;
      const isSameDate = apt.date === date;
      const isActiveStatus = apt.status === 'confirmed' || apt.status === 'pending';
      return isSameDoctor && isSameDate && isActiveStatus;
    });

    return {
      isFullDayBlocked: !!dayBlock,
      blockedReason: dayBlock ? dayBlock.reason : '',
      occupiedTimes: activeApts.map(a => a.time)
    };
  }

  loginPatient(identificationIdOrPhone) {
    const data = this.getAll();
    const query = identificationIdOrPhone.trim().toLowerCase();
    const patient = data.patients.find(p => 
      p.identificationId.toLowerCase() === query || 
      p.phone.replace(/\s+/g, '') === query.replace(/\s+/g, '') ||
      (p.email && p.email.toLowerCase() === query)
    );

    if (!patient) {
      return { success: false, message: 'No se encontró ningún paciente registrado con esa Cédula / DNI o Teléfono.' };
    }

    data.currentUser = patient;
    this.saveAll(data);
    return { success: true, patient };
  }

  registerPatient({ name, identificationId, phone, email, birthDate = '1995-05-15' }) {
    const data = this.getAll();
    let patient = data.patients.find(p => p.identificationId === identificationId || (phone && p.phone === phone));

    if (patient) {
      // Patient already exists, update & log in
      patient.name = name || patient.name;
      patient.phone = phone || patient.phone;
      patient.email = email || patient.email;
      data.currentUser = patient;
      this.saveAll(data);
      return { success: true, patient, isExisting: true };
    }

    patient = {
      id: 'pat-' + Math.floor(1000 + Math.random() * 9000),
      name: name,
      identificationId: identificationId || 'DNI-' + Math.floor(100000 + Math.random() * 900000),
      birthDate: birthDate,
      phone: phone || '',
      email: email || `${name.toLowerCase().replace(/\s+/g, '.')}@email.com`,
      medicalBackground: {
        allergies: ['Sin alergias declaradas'],
        systemicDiseases: [],
        medications: [],
        bloodType: 'O+'
      }
    };

    data.patients.unshift(patient);
    data.currentUser = patient;
    this.saveAll(data);
    return { success: true, patient, isExisting: false };
  }

  logoutPatient() {
    const data = this.getAll();
    data.currentUser = null;
    this.saveAll(data);
  }

  addAppointment(newApt) {
    const data = this.getAll();

    // Check slot availability to prevent doctor calendar clashes
    const check = this.isSlotAvailable(newApt.doctorId, newApt.date, newApt.time);
    if (!check.available) {
      return { success: false, message: check.reason };
    }

    let pId = newApt.patientId || data.currentUser?.id;
    let pName = newApt.patientName || data.currentUser?.name;
    let pPhone = newApt.patientPhone || data.currentUser?.phone;

    if (newApt.patientName && newApt.patientDni) {
      const reg = this.registerPatient({
        name: newApt.patientName,
        identificationId: newApt.patientDni,
        phone: newApt.patientPhone,
        email: newApt.patientEmail
      });
      pId = reg.patient.id;
      pName = reg.patient.name;
      pPhone = reg.patient.phone;
    }

    const id = 'apt-' + Math.floor(1000 + Math.random() * 9000);
    const appointment = {
      id,
      patientId: pId,
      patientName: pName,
      patientPhone: pPhone,
      status: 'pending',
      createdAt: new Date().toISOString(),
      ...newApt
    };
    data.appointments.unshift(appointment);
    this.saveAll(data);
    return { success: true, appointment };
  }

  updateAppointmentStatus(id, newStatus) {
    const data = this.getAll();
    const apt = data.appointments.find(a => a.id === id);
    if (apt) {
      apt.status = newStatus;
      this.saveAll(data);
    }
    return apt;
  }

  completeAppointment(id, cost = null, diagnosis = '', treatment = '') {
    const data = this.getAll();
    const apt = data.appointments.find(a => a.id === id);
    if (!apt) return { success: false, message: 'Cita no encontrada.' };

    const doc = data.doctors.find(d => d.id === apt.doctorId) || data.doctors[0];
    const service = data.services.find(s => s.id === apt.serviceId);
    const finalCost = cost !== null ? parseFloat(cost) : (service ? service.price : 60.00);

    apt.status = 'completed';
    apt.cost = finalCost;
    apt.doctorId = doc.id;
    apt.doctorName = doc.name;

    // Create associated clinical record with EXACT doctor and patient association
    const record = {
      id: 'rec-' + (data.clinicalRecords.length + 1),
      patientId: apt.patientId,
      doctorId: doc.id,
      doctorName: doc.name,
      date: new Date().toISOString().split('T')[0],
      diagnosis: diagnosis || `Atención realizada para ${apt.serviceName}. ${apt.chiefComplaint ? 'Motivo: ' + apt.chiefComplaint : ''}`,
      treatmentApplied: treatment || `Procedimiento de ${apt.serviceName} completado con éxito.`,
      prescriptions: '',
      observations: 'Atención completada desde la agenda médica.',
      nextRecommendations: 'Control preventivo recomendado en 6 meses.',
      cost: finalCost
    };

    data.clinicalRecords.unshift(record);
    this.saveAll(data);
    return { 
      success: true, 
      message: `Atención completada para ${apt.patientName} por ${doc.name}. Cobro registrado de $${finalCost.toFixed(2)} en caja.`, 
      record 
    };
  }

  getDoctorRevenue(doctorId = 'all') {
    const data = this.getAll();
    let total = 0;

    data.clinicalRecords.forEach(r => {
      if (doctorId === 'all' || r.doctorId === doctorId) {
        total += (parseFloat(r.cost) || 0);
      }
    });

    return total;
  }

  cancelAppointment(id) {
    const data = this.getAll();
    const apt = data.appointments.find(a => a.id === id);
    if (!apt) return { success: false, message: 'Cita no encontrada.' };

    // Check 24-hour restriction rule
    const aptDateTime = new Date(`${apt.date}T${apt.time}`);
    const now = new Date();
    const diffHours = (aptDateTime - now) / (1000 * 60 * 60);

    if (diffHours < 24 && diffHours > 0) {
      return {
        success: false,
        message: 'No es posible cancelar o reprogramar citas con menos de 24 horas de anticipación según la política de la clínica.'
      };
    }

    apt.status = 'cancelled';
    this.saveAll(data);
    return { success: true, message: 'Cita cancelada exitosamente.' };
  }

  // --- Patients & Medical History ---
  getPatients() {
    return this.getAll().patients;
  }

  getPatientById(id) {
    return this.getPatients().find(p => p.id === id);
  }

  searchPatients(query) {
    if (!query) return this.getPatients();
    const q = query.toLowerCase();
    return this.getPatients().filter(p => 
      p.name.toLowerCase().includes(q) ||
      p.identificationId.includes(q) ||
      p.phone.includes(q)
    );
  }

  updateMedicalBackground(patientId, newBackground) {
    const data = this.getAll();
    const patient = data.patients.find(p => p.id === patientId);
    if (patient) {
      patient.medicalBackground = { ...patient.medicalBackground, ...newBackground };
      this.saveAll(data);
    }
  }

  // --- Clinical Records ---
  getClinicalRecords(patientId) {
    const records = this.getAll().clinicalRecords;
    if (!patientId) return records;
    return records.filter(r => r.patientId === patientId);
  }

  addClinicalRecord(record) {
    const data = this.getAll();
    const newRecord = {
      id: 'rec-' + (data.clinicalRecords.length + 1),
      date: new Date().toISOString().split('T')[0],
      ...record
    };
    data.clinicalRecords.unshift(newRecord);
    this.saveAll(data);
    return newRecord;
  }

  // --- Odontogram ---
  getOdontogram(patientId) {
    const data = this.getAll();
    return data.odontogram[patientId] || {};
  }

  updateToothCondition(patientId, toothNumber, condition, notes = '') {
    const data = this.getAll();
    if (!data.odontogram[patientId]) {
      data.odontogram[patientId] = {};
    }
    data.odontogram[patientId][toothNumber] = { condition, notes, updatedAt: new Date().toISOString() };
    this.saveAll(data);
    return data.odontogram[patientId];
  }

  // --- Schedule Blocking & Unblocking ---
  getBlockedSchedule() {
    return this.getAll().blockedSchedule;
  }

  addBlockedSchedule(doctorId, date, reason) {
    const data = this.getAll();
    data.blockedSchedule.push({ doctorId, date, reason });
    this.saveAll(data);
  }

  removeBlockedSchedule(date, doctorId = null) {
    const data = this.getAll();
    data.blockedSchedule = data.blockedSchedule.filter(b => !(b.date === date && (!doctorId || b.doctorId === doctorId)));
    this.saveAll(data);
    return { success: true, message: 'Bloqueo eliminado correctamente.' };
  }

  rescheduleAppointment(id, newDate, newTime) {
    const data = this.getAll();
    const apt = data.appointments.find(a => a.id === id);
    if (!apt) return { success: false, message: 'Cita no encontrada.' };

    const check = this.isSlotAvailable(apt.doctorId, newDate, newTime);
    if (!check.available) {
      return { success: false, message: check.reason };
    }

    apt.date = newDate;
    apt.time = newTime;
    apt.status = 'confirmed'; // Auto-confirm on reschedule by admin
    this.saveAll(data);
    return { success: true, message: `Cita reprogramada con éxito para el ${newDate} a las ${newTime}.` };
  }

  resetDemoData() {
    this.saveAll(INITIAL_DATA);
  }
}

export const db = new OdontoDB();
