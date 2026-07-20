// patientModule.js - Public Patient Facing Booking Engine for OdontoSystem

import { db } from './db.js';

export class PatientModule {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.selectedService = null;
    this.selectedDoctor = null;
    this.selectedDate = new Date().toISOString().split('T')[0];
    this.selectedTime = '09:00';
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="space-y-8 animate-fade-in">
        <!-- Hero Header -->
        <div class="glass-card p-6 md:p-8 rounded-3xl relative overflow-hidden bg-gradient-to-r from-blue-900/50 via-slate-900/70 to-slate-900/90 border border-blue-500/30 shadow-2xl">
          <div class="absolute -right-10 -bottom-10 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div class="relative z-10 space-y-2 max-w-2xl">
            <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30 text-xs font-semibold">
              <i data-lucide="sparkles" class="w-3.5 h-3.5"></i> Reserva de Citas en Línea • OdontoSystem
            </div>
            <h1 class="text-2xl md:text-4xl font-extrabold text-white">Agenda tu Consulta Odontológica 🦷</h1>
            <p class="text-xs md:text-sm text-slate-300">
              Completa tus datos de contacto, selecciona el tratamiento y elige la fecha y hora de tu preferencia. Tu cita quedará reservada de inmediato.
            </p>
          </div>
        </div>

        <!-- Main Content Area: Fast Booking Wizard -->
        <div id="patient-subview-content"></div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();

    this.renderFastBookingWizard();
  }

  // --- EASY FAST BOOKING WIZARD ---
  renderFastBookingWizard() {
    const subview = this.container.querySelector('#patient-subview-content');
    if (!subview) return;

    const services = db.getServices();
    const doctors = db.getDoctors();
    const currentUser = db.getCurrentUser();

    subview.innerHTML = `
      <div class="max-w-3xl mx-auto glass-card p-6 md:p-8 rounded-3xl space-y-6 border border-blue-500/20 shadow-2xl bg-slate-900/90">
        <div class="pb-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 class="text-xl font-extrabold text-white flex items-center gap-2">
              <i data-lucide="calendar-check" class="w-6 h-6 text-blue-400"></i> Formulario de Reserva Inmediata
            </h2>
            <p class="text-xs text-slate-400">Ingresa tus datos de contacto y selecciona tu horario disponible.</p>
          </div>
          <span class="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Sistema en Vivo
          </span>
        </div>

        <form id="easy-booking-form" class="space-y-6">
          <!-- Step 1: Patient Personal Data -->
          <div class="space-y-3">
            <label class="block text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
              <i data-lucide="user" class="w-4 h-4"></i> Paso 1: Tus Datos de Contacto
            </label>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label class="block text-slate-300 font-semibold mb-1">Nombre y Apellido *</label>
                <input 
                  type="text" 
                  id="easy-name-input" 
                  value="${currentUser ? currentUser.name : ''}"
                  placeholder="Ej: María Fernández"
                  required 
                  class="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl p-3 focus:outline-none focus:border-blue-500 font-semibold"
                />
              </div>

              <div>
                <label class="block text-slate-300 font-semibold mb-1">Cédula / DNI *</label>
                <input 
                  type="text" 
                  id="easy-dni-input" 
                  value="${currentUser ? currentUser.identificationId : ''}"
                  placeholder="Ej: 1729384059"
                  required 
                  class="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl p-3 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label class="block text-slate-300 font-semibold mb-1">Teléfono / WhatsApp *</label>
                <input 
                  type="tel" 
                  id="easy-phone-input" 
                  value="${currentUser ? currentUser.phone : ''}"
                  placeholder="Ej: 0991234567"
                  required 
                  class="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl p-3 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>
            </div>
          </div>

          <!-- Step 2: Treatment & Doctor Selection Grid -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-blue-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <i data-lucide="stethoscope" class="w-4 h-4"></i> Paso 2: Servicio Odontológico
              </label>
              <select id="easy-service-select" class="w-full bg-slate-950 border border-slate-700 text-slate-200 text-xs font-semibold rounded-xl p-3 focus:outline-none focus:border-blue-500">
                ${services.map(s => `
                  <option value="${s.id}" ${this.selectedService === s.id ? 'selected' : ''}>
                    ${s.name} - $${s.price.toFixed(2)} (${s.durationMin} min)
                  </option>
                `).join('')}
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold text-blue-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <i data-lucide="user-check" class="w-4 h-4"></i> Profesional Preferido
              </label>
              <select id="easy-doctor-select" class="w-full bg-slate-950 border border-slate-700 text-slate-200 text-xs font-semibold rounded-xl p-3 focus:outline-none focus:border-blue-500">
                <option value="">🟢 Cualquier Odontólogo Disponible</option>
                ${doctors.map(d => `
                  <option value="${d.id}" ${this.selectedDoctor === d.id ? 'selected' : ''}>👨‍⚕️ ${d.name} (${d.specialty.split('&')[0]})</option>
                `).join('')}
              </select>
            </div>
          </div>

          <!-- Step 3: Date & Interactive Visual Time Slots -->
          <div class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <label class="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                <i data-lucide="calendar" class="w-4 h-4"></i> Paso 3: Fecha y Horario de Atención
              </label>
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold text-slate-300">Seleccionar Fecha:</span>
                <input 
                  type="date" 
                  id="easy-date-input" 
                  min="${new Date().toISOString().split('T')[0]}"
                  value="${this.selectedDate}"
                  class="bg-slate-950 border border-slate-700 text-slate-200 text-xs font-mono font-bold rounded-xl px-3 py-1.5 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <!-- Time Slots Pill Container -->
            <div class="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <span class="text-[11px] text-slate-400 block font-medium">Horarios disponibles para la fecha seleccionada (haz clic para seleccionar):</span>
              <div id="easy-time-pills" class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <!-- Dynamically rendered pill buttons -->
              </div>
              <input type="hidden" id="easy-selected-time" value="${this.selectedTime}" />
            </div>
          </div>

          <!-- Motivo adicional opcional -->
          <div>
            <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Motivo de Consulta o Molestia (Opcional)</label>
            <input 
              type="text" 
              id="easy-complaint-input"
              placeholder="Ej: Dolor leve de muela, limpieza preventiva, revisión..."
              class="w-full bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:border-blue-500 placeholder-slate-600"
            />
          </div>

          <!-- Submit Action Button -->
          <button type="submit" id="easy-submit-btn" class="w-full py-4 bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 text-white font-extrabold text-sm rounded-2xl shadow-xl shadow-blue-600/20 transition flex items-center justify-center gap-2">
            <i data-lucide="sparkles" class="w-5 h-5"></i> Confirmar y Reservar Cita Ahora
          </button>
        </form>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();

    const doctorSelect = subview.querySelector('#easy-doctor-select');
    const dateInput = subview.querySelector('#easy-date-input');
    const timePillsContainer = subview.querySelector('#easy-time-pills');
    const hiddenTimeInput = subview.querySelector('#easy-selected-time');

    const updateTimeSlots = () => {
      const docId = doctorSelect.value;
      const date = dateInput.value;
      this.selectedDoctor = docId;
      this.selectedDate = date;

      const info = db.getDoctorOccupiedSlots(docId, date);
      const allSlots = [
        { time: '08:00', label: '08:00 AM' },
        { time: '09:00', label: '09:00 AM' },
        { time: '10:00', label: '10:00 AM' },
        { time: '11:00', label: '11:00 AM' },
        { time: '14:00', label: '02:00 PM' },
        { time: '15:00', label: '03:00 PM' },
        { time: '16:00', label: '04:00 PM' },
        { time: '17:00', label: '05:00 PM' }
      ];

      if (info.isFullDayBlocked) {
        timePillsContainer.innerHTML = `
          <div class="col-span-full p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs text-center font-semibold">
            🚫 Fecha bloqueada para este profesional (${info.blockedReason || 'Feriado / Simposio'}). Por favor elige otra fecha.
          </div>
        `;
        return;
      }

      let pillsHtml = '';
      let selectedTimeVal = hiddenTimeInput.value || '09:00';

      allSlots.forEach(s => {
        const isOccupied = info.occupiedTimes.includes(s.time);
        if (isOccupied) {
          pillsHtml += `
            <button type="button" disabled class="p-2.5 rounded-xl bg-slate-900 border border-red-500/30 text-red-400/60 text-xs font-mono font-bold cursor-not-allowed opacity-60 flex items-center justify-center gap-1">
              <i data-lucide="lock" class="w-3.5 h-3.5"></i> ${s.label}
            </button>
          `;
        } else {
          const isSelected = selectedTimeVal === s.time;
          pillsHtml += `
            <button type="button" data-time="${s.time}" class="time-pill-btn p-2.5 rounded-xl text-xs font-mono font-extrabold transition flex items-center justify-center gap-1.5 ${isSelected ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 border border-emerald-400' : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 hover:border-emerald-500/40'}">
              <i data-lucide="${isSelected ? 'check-circle-2' : 'clock'}" class="w-3.5 h-3.5 text-emerald-400"></i> ${s.label}
            </button>
          `;
        }
      });

      timePillsContainer.innerHTML = pillsHtml;

      if (window.lucide) window.lucide.createIcons();

      // Attach Pill Click Handlers
      timePillsContainer.querySelectorAll('.time-pill-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const timeVal = e.currentTarget.getAttribute('data-time');
          hiddenTimeInput.value = timeVal;
          this.selectedTime = timeVal;
          updateTimeSlots();
        });
      });
    };

    doctorSelect.addEventListener('change', updateTimeSlots);
    dateInput.addEventListener('change', updateTimeSlots);
    updateTimeSlots();

    // Form Submission
    subview.querySelector('#easy-booking-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = subview.querySelector('#easy-name-input').value.trim();
      const dni = subview.querySelector('#easy-dni-input').value.trim();
      const phone = subview.querySelector('#easy-phone-input').value.trim();
      const srvId = subview.querySelector('#easy-service-select').value;
      const docId = subview.querySelector('#easy-doctor-select').value;
      const date = subview.querySelector('#easy-date-input').value;
      const time = hiddenTimeInput.value || '09:00';
      const complaint = subview.querySelector('#easy-complaint-input').value.trim();

      const services = db.getServices();
      const doctors = db.getDoctors();
      const srv = services.find(s => s.id === srvId);
      const doc = doctors.find(d => d.id === docId) || doctors[0];

      const res = db.addAppointment({
        patientName: name,
        patientDni: dni,
        patientPhone: phone,
        serviceId: srvId,
        serviceName: srv ? srv.name : 'Consulta Odontológica',
        doctorId: doc.id,
        doctorName: doc.name,
        date,
        time,
        chiefComplaint: complaint || 'Consulta regular'
      });

      if (!res.success) {
        alert(`❌ No se pudo agendar la cita:\n${res.message}`);
        return;
      }

      this.showBookingConfirmationModal(res.appointment);
    });
  }

  showBookingConfirmationModal(apt) {
    let modalContainer = document.getElementById('doctor-modal-mount');
    if (!modalContainer) {
      modalContainer = document.createElement('div');
      modalContainer.id = 'doctor-modal-mount';
      document.body.appendChild(modalContainer);
    }

    modalContainer.innerHTML = `
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
        <div class="glass-card w-full max-w-md p-6 md:p-8 rounded-3xl space-y-6 shadow-2xl border border-emerald-500/40 bg-slate-900/95 text-center">
          <div class="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/10">
            <i data-lucide="check-circle-2" class="w-10 h-10"></i>
          </div>

          <div class="space-y-1">
            <h3 class="text-xl font-extrabold text-white">¡Cita Reservada con Éxito! 🎉</h3>
            <p class="text-xs text-slate-300">Hemos registrado tu cita. Te esperamos en la clínica.</p>
          </div>

          <div class="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 text-xs text-left space-y-2 font-medium">
            <div class="flex items-center justify-between">
              <span class="text-slate-400">Paciente:</span>
              <span class="font-bold text-white">${apt.patientName}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-slate-400">Tratamiento:</span>
              <span class="font-bold text-blue-400">${apt.serviceName}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-slate-400">Profesional:</span>
              <span class="font-semibold text-slate-200">${apt.doctorName}</span>
            </div>
            <div class="flex items-center justify-between border-t border-slate-800 pt-2 text-emerald-400 font-mono font-bold">
              <span>📅 ${apt.date}</span>
              <span>⏰ ${apt.time}</span>
            </div>
          </div>

          <button id="close-confirm-modal-btn" class="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-600/30 transition">
            Entendido
          </button>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();

    modalContainer.querySelector('#close-confirm-modal-btn').addEventListener('click', () => {
      modalContainer.innerHTML = '';
      this.render();
    });
  }
}
