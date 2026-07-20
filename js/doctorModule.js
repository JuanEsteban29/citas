// doctorModule.js - Doctor & Clinic Admin Dashboard Engine for OdontoSystem

import { db } from './db.js';
import { ClinicalRecordModule } from './clinicalRecord.js';

export class DoctorModule {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.activeTab = 'dashboard'; // 'dashboard', 'appointments', 'patients', 'schedule'
    this.selectedPatientId = null;
    this.selectedDoctorId = 'all'; // 'all' (Admin View) or 'doc-1', 'doc-2', 'doc-3'
  }

  render() {
    if (!this.container) return;

    const doctors = db.getDoctors();
    const currentDoc = doctors.find(d => d.id === this.selectedDoctorId);

    this.container.innerHTML = `
      <div class="space-y-8 animate-fade-in">
        <!-- Admin & Multi-Doctor Header -->
        <div class="glass-card p-6 rounded-3xl flex flex-wrap items-center justify-between gap-4 border border-blue-500/20 bg-slate-900/90">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-2xl bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold text-xl">
              <i data-lucide="user-cog" class="w-6 h-6"></i>
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h1 class="text-xl font-bold text-white">Panel de Gestión Médica & Clínica</h1>
                <span class="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 text-[10px] font-bold uppercase tracking-wider">
                  ${this.selectedDoctorId === 'all' ? 'Administrador General' : 'Panel Personal de Doctor'}
                </span>
              </div>
              <p class="text-xs text-slate-400">
                ${currentDoc ? `${currentDoc.name} — ${currentDoc.specialty} (Matrícula: ${currentDoc.licenseNumber})` : 'Vista Consolidada de la Clínica OdontoSystem'}
              </p>
            </div>
          </div>

          <!-- Doctor Selector Dropdown & Patient Quick Search -->
          <div class="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <!-- Doctor Selector -->
            <div class="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-700">
              <span class="text-xs font-semibold text-slate-400 pl-2 flex items-center gap-1">
                <i data-lucide="stethoscope" class="w-3.5 h-3.5 text-blue-400"></i> Vista Doctor:
              </span>
              <select id="doc-active-select" class="bg-slate-900 text-slate-200 text-xs font-bold rounded-lg p-2 focus:outline-none focus:border-blue-500">
                <option value="all" ${this.selectedDoctorId === 'all' ? 'selected' : ''}>🏢 Todos los Doctores (Vista Admin)</option>
                ${doctors.map(d => `
                  <option value="${d.id}" ${this.selectedDoctorId === d.id ? 'selected' : ''}>
                    👨‍⚕️ ${d.name} (${d.specialty.split('&')[0]})
                  </option>
                `).join('')}
              </select>
            </div>

            <!-- Patient Quick Search -->
            <div class="relative w-full md:w-64">
              <input 
                type="text" 
                id="doc-global-patient-search"
                placeholder="Buscar paciente (Nombre, DNI)..."
                class="w-full bg-slate-950 border border-slate-700 text-slate-200 text-xs rounded-xl pl-9 pr-4 py-2.5 focus:outline-none focus:border-blue-500"
              />
              <i data-lucide="search" class="w-4 h-4 text-slate-500 absolute left-3 top-3"></i>
            </div>
          </div>
        </div>

        <!-- Admin Navigation Tabs (Focused on Priority Tasks) -->
        <div class="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
          <button id="doc-tab-dash" class="doc-tab-btn px-4 py-2 text-xs font-bold rounded-xl transition bg-blue-600 text-white flex items-center gap-2">
            <i data-lucide="layout-dashboard" class="w-4 h-4"></i> Dashboard & Métricas
          </button>
          <button id="doc-tab-apts" class="doc-tab-btn px-4 py-2 text-xs font-bold rounded-xl transition text-slate-400 hover:text-slate-200 hover:bg-slate-800 flex items-center gap-2">
            <i data-lucide="calendar-check" class="w-4 h-4"></i> Agenda de Citas
          </button>
          <button id="doc-tab-reports" class="doc-tab-btn px-4 py-2 text-xs font-bold rounded-xl transition text-slate-400 hover:text-slate-200 hover:bg-slate-800 flex items-center gap-2">
            <i data-lucide="bar-chart-3" class="w-4 h-4"></i> Reportes & Métricas
          </button>
          <button id="doc-tab-schedule" class="doc-tab-btn px-4 py-2 text-xs font-bold rounded-xl transition text-slate-400 hover:text-slate-200 hover:bg-slate-800 flex items-center gap-2">
            <i data-lucide="clock" class="w-4 h-4"></i> Horarios & Bloqueos
          </button>
          <button id="doc-tab-clinic" class="doc-tab-btn px-4 py-2 text-xs font-bold rounded-xl transition text-slate-400 hover:text-slate-200 hover:bg-slate-800 flex items-center gap-2">
            <i data-lucide="settings" class="w-4 h-4"></i> Médicos & Servicios
          </button>
        </div>

        <!-- Doctor Subview Content -->
        <div id="doctor-subview-content"></div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();

    this.attachEvents();
    this.renderDashboardView();
  }

  attachEvents() {
    const docSelect = this.container.querySelector('#doc-active-select');
    if (docSelect) {
      docSelect.addEventListener('change', (e) => {
        this.selectedDoctorId = e.target.value;
        this.render();
      });
    }

    const tabDash = this.container.querySelector('#doc-tab-dash');
    const tabApts = this.container.querySelector('#doc-tab-apts');
    const tabReports = this.container.querySelector('#doc-tab-reports');
    const tabSchedule = this.container.querySelector('#doc-tab-schedule');
    const tabClinic = this.container.querySelector('#doc-tab-clinic');

    if (tabDash) tabDash.addEventListener('click', () => this.switchTab('dashboard'));
    if (tabApts) tabApts.addEventListener('click', () => this.switchTab('appointments'));
    if (tabReports) tabReports.addEventListener('click', () => this.switchTab('reports'));
    if (tabSchedule) tabSchedule.addEventListener('click', () => this.switchTab('schedule'));
    if (tabClinic) tabClinic.addEventListener('click', () => this.switchTab('clinic'));
  }

  switchTab(tabName) {
    this.activeTab = tabName;
    const tabs = this.container.querySelectorAll('.doc-tab-btn');
    tabs.forEach(btn => {
      btn.className = 'doc-tab-btn px-4 py-2 text-xs font-bold rounded-xl transition text-slate-400 hover:text-slate-200 hover:bg-slate-800 flex items-center gap-2';
    });

    const activeMap = {
      dashboard: '#doc-tab-dash',
      appointments: '#doc-tab-apts',
      reports: '#doc-tab-reports',
      schedule: '#doc-tab-schedule',
      clinic: '#doc-tab-clinic'
    };

    const activeBtn = this.container.querySelector(activeMap[tabName]);
    if (activeBtn) {
      activeBtn.className = 'doc-tab-btn px-4 py-2 text-xs font-bold rounded-xl transition bg-blue-600 text-white flex items-center gap-2';
    }

    if (tabName === 'dashboard') this.renderDashboardView();
    else if (tabName === 'appointments') this.renderAppointmentsAdminView();
    else if (tabName === 'reports') this.renderReportsAdminView();
    else if (tabName === 'schedule') this.renderScheduleAdminView();
    else if (tabName === 'clinic') this.renderClinicSettingsView();
  }

  // --- DASHBOARD VIEW ---
  renderDashboardView() {
    const subview = this.container.querySelector('#doctor-subview-content');
    const allAppointments = db.getAppointments();
    const patients = db.getPatients();
    const allRecords = db.getClinicalRecords();

    const appointments = this.selectedDoctorId === 'all'
      ? allAppointments
      : allAppointments.filter(a => a.doctorId === this.selectedDoctorId);

    const records = this.selectedDoctorId === 'all'
      ? allRecords
      : allRecords.filter(r => r.doctorId === this.selectedDoctorId);

    const pendingCount = appointments.filter(a => a.status === 'pending').length;
    const confirmedCount = appointments.filter(a => a.status === 'confirmed').length;
    const completedCount = appointments.filter(a => a.status === 'completed').length;
    const totalEstIncome = db.getDoctorRevenue(this.selectedDoctorId);

    const doctors = db.getDoctors();
    const currentDoc = doctors.find(d => d.id === this.selectedDoctorId);

    subview.innerHTML = `
      <div class="space-y-6">
        <!-- Banner Filter Info -->
        <div class="p-3 glass-card rounded-xl text-xs flex items-center justify-between border border-blue-500/20">
          <span class="text-slate-300 flex items-center gap-2">
            <i data-lucide="filter" class="w-4 h-4 text-blue-400"></i>
            Filtrando métricas para: <strong class="text-blue-300 font-bold">${currentDoc ? currentDoc.name : 'Todos los Doctores de la Clínica'}</strong>
          </span>
          <span class="text-slate-400 font-mono">${appointments.length} cita(s) asociadas</span>
        </div>

        <!-- Metric Cards Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
            <div class="flex items-center justify-between text-slate-400">
              <span class="text-xs font-medium">Citas Pendientes</span>
              <div class="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <i data-lucide="clock" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="text-2xl font-extrabold text-white font-mono">${pendingCount}</div>
            <div class="text-[11px] text-amber-400">Por aprobar por el médico</div>
          </div>

          <div class="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
            <div class="flex items-center justify-between text-slate-400">
              <span class="text-xs font-medium">Citas Confirmadas</span>
              <div class="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                <i data-lucide="calendar-check" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="text-2xl font-extrabold text-white font-mono">${confirmedCount}</div>
            <div class="text-[11px] text-blue-400">Programadas en agenda</div>
          </div>

          <div class="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
            <div class="flex items-center justify-between text-slate-400">
              <span class="text-xs font-medium">Pacientes Registrados</span>
              <div class="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                <i data-lucide="users" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="text-2xl font-extrabold text-white font-mono">${patients.length}</div>
            <div class="text-[11px] text-purple-400">Fichas clínicas activas</div>
          </div>

          <div class="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
            <div class="flex items-center justify-between text-slate-400">
              <span class="text-xs font-medium">Ingresos Generados</span>
              <div class="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <i data-lucide="dollar-sign" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="text-2xl font-extrabold text-white font-mono">$${totalEstIncome.toFixed(2)}</div>
            <div class="text-[11px] text-emerald-400">Atenciones realizadas</div>
          </div>
        </div>

        <!-- Recent Appointments Section -->
        <div class="glass-card p-6 rounded-2xl space-y-4 border border-slate-800">
          <div class="flex items-center justify-between">
            <h2 class="text-base font-bold text-white flex items-center gap-2">
              <i data-lucide="list-todo" class="w-5 h-5 text-blue-400"></i> Próximas Citas Médicas
            </h2>
            <button id="dash-view-all-apts" class="text-xs font-semibold text-blue-400 hover:text-blue-300 transition">
              Ver agenda completa →
            </button>
          </div>

          ${appointments.length === 0 ? `
            <p class="text-xs text-slate-500 italic text-center p-6">No hay citas registradas para el filtro seleccionado.</p>
          ` : `
            <div class="space-y-3">
              ${appointments.slice(0, 5).map(apt => `
                <div class="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold text-sm">
                      ${apt.patientName.charAt(0)}
                    </div>
                    <div>
                      <h3 class="text-sm font-bold text-white">${apt.patientName}</h3>
                      <p class="text-xs text-slate-400">${apt.serviceName} • <span class="text-blue-400 font-mono">${apt.date} a las ${apt.time}</span> (${apt.doctorName})</p>
                    </div>
                  </div>

                  <div class="flex items-center gap-2">
                  ${apt.status === 'pending' ? `
                    <button data-id="${apt.id}" data-action="confirm" class="dash-apt-action px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition flex items-center gap-1">
                      <i data-lucide="check" class="w-3.5 h-3.5"></i> Aprobar
                    </button>
                    <button data-id="${apt.id}" data-action="reject" class="dash-apt-action px-3 py-1.5 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 font-semibold text-xs rounded-lg transition">
                      Rechazar
                    </button>
                  ` : apt.status === 'confirmed' ? `
                    <button data-id="${apt.id}" data-action="complete" class="dash-apt-action px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow transition flex items-center gap-1">
                      <i data-lucide="dollar-sign" class="w-3.5 h-3.5"></i> Completar & Cobrar
                    </button>
                  ` : `
                    <span class="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase badge-completed">
                      Completada
                    </span>
                  `}
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();

    subview.querySelector('#dash-view-all-apts').addEventListener('click', () => this.switchTab('appointments'));

    subview.querySelectorAll('.dash-apt-action').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const aptId = e.currentTarget.getAttribute('data-id');
        const action = e.currentTarget.getAttribute('data-action');
        const apt = db.getAppointments().find(a => a.id === aptId);

        if (action === 'confirm') {
          db.updateAppointmentStatus(aptId, 'confirmed');
          alert('✅ Cita confirmada exitosamente. Se ha notificado al paciente.');
        } else if (action === 'reject') {
          db.updateAppointmentStatus(aptId, 'cancelled');
          alert('❌ Cita rechazada.');
        } else if (action === 'complete') {
          this.openCustomCompletionModal(aptId, (res) => {
            alert(`✅ ${res.message}`);
            this.renderDashboardView();
          });
          return;
        }
        this.renderDashboardView();
      });
    });
  }

  // --- APPOINTMENTS ADMIN VIEW ---
  renderAppointmentsAdminView() {
    const subview = this.container.querySelector('#doctor-subview-content');
    const allAppointments = db.getAppointments();

    const appointments = this.selectedDoctorId === 'all'
      ? allAppointments
      : allAppointments.filter(a => a.doctorId === this.selectedDoctorId);

    const doctors = db.getDoctors();
    const currentDoc = doctors.find(d => d.id === this.selectedDoctorId);

    subview.innerHTML = `
      <div class="glass-card p-6 rounded-2xl space-y-6 border border-slate-800">
        <div class="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h2 class="text-lg font-bold text-white flex items-center gap-2">
              <i data-lucide="calendar" class="w-5 h-5 text-blue-400"></i> Agenda de Citas Médicas
            </h2>
            <p class="text-xs text-slate-400">
              Mostrando agenda para: <span class="text-blue-400 font-bold">${currentDoc ? currentDoc.name : 'Todos los Odontólogos'}</span>
            </p>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-300">
            <thead class="bg-slate-900/90 text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th class="p-3">Paciente</th>
                <th class="p-3">Servicio / Motivo</th>
                <th class="p-3">Fecha & Hora</th>
                <th class="p-3">Doctor Asignado</th>
                <th class="p-3">Estado</th>
                <th class="p-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60">
              ${appointments.length === 0 ? `
                <tr>
                  <td colspan="6" class="p-6 text-center text-slate-500 italic">No hay citas registradas para este doctor.</td>
                </tr>
              ` : appointments.map(apt => `
                <tr class="hover:bg-slate-800/40 transition">
                  <td class="p-3 font-semibold text-white">
                    ${apt.patientName}
                    <span class="block text-[10px] font-normal text-slate-400">${apt.patientPhone || ''}</span>
                  </td>
                  <td class="p-3">
                    <span class="font-medium text-blue-300 block">${apt.serviceName}</span>
                    <span class="text-[11px] text-slate-400 truncate max-w-xs block">${apt.chiefComplaint || 'Sin detalle'}</span>
                  </td>
                  <td class="p-3 font-mono">
                    ${apt.date}
                    <span class="block text-slate-400">${apt.time}</span>
                  </td>
                  <td class="p-3 text-slate-300 font-medium">${apt.doctorName || 'Doctor Asignado'}</td>
                  <td class="p-3">
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${apt.status === 'pending' ? 'badge-pending' : apt.status === 'confirmed' ? 'badge-confirmed' : apt.status === 'completed' ? 'badge-completed' : 'badge-cancelled'}">
                      ${apt.status === 'completed' ? 'Completada ($' + (apt.cost || 0).toFixed(0) + ')' : apt.status}
                    </span>
                  </td>
                  <td class="p-3 text-right space-x-1">
                    ${apt.status === 'pending' ? `
                      <button data-id="${apt.id}" data-action="confirm" class="apt-admin-btn px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition">
                        Aprobar
                      </button>
                      <button data-id="${apt.id}" data-action="reject" class="apt-admin-btn px-2.5 py-1 bg-red-600/20 text-red-400 hover:bg-red-600/30 rounded-lg transition">
                        Rechazar
                      </button>
                    ` : apt.status === 'confirmed' ? `
                      <button data-id="${apt.id}" data-action="complete" class="apt-admin-btn px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition">
                        Completar & Cobrar
                      </button>
                      <button data-id="${apt.id}" data-action="reschedule" class="apt-admin-btn px-2.5 py-1 bg-purple-600/20 text-purple-300 hover:bg-purple-600/30 border border-purple-500/30 font-semibold rounded-lg transition">
                        Reprogramar
                      </button>
                      <button data-patient-id="${apt.patientId}" class="open-ehr-btn px-2.5 py-1 bg-slate-800 text-slate-300 hover:bg-slate-700 font-semibold rounded-lg transition">
                        Ficha
                      </button>
                    ` : `
                      <button data-patient-id="${apt.patientId}" class="open-ehr-btn px-2.5 py-1 bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 border border-blue-500/30 font-semibold rounded-lg transition">
                        Ver Ficha
                      </button>
                    `}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();

    subview.querySelectorAll('.apt-admin-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const aptId = e.currentTarget.getAttribute('data-id');
        const action = e.currentTarget.getAttribute('data-action');

        if (action === 'confirm') {
          db.updateAppointmentStatus(aptId, 'confirmed');
          alert('✅ Cita confirmada exitosamente. Se ha notificado al paciente.');
        } else if (action === 'reject') {
          db.updateAppointmentStatus(aptId, 'cancelled');
          alert('❌ Cita rechazada.');
        } else if (action === 'complete') {
          this.openCustomCompletionModal(aptId, (res) => {
            alert(`✅ ${res.message}`);
            this.renderAppointmentsAdminView();
          });
          return;
        } else if (action === 'reschedule') {
          this.openRescheduleModal(aptId, (res) => {
            if (!res.success) alert(`❌ ${res.message}`);
            else alert(`✅ ${res.message}`);
            this.renderAppointmentsAdminView();
          });
          return;
        }
        this.renderAppointmentsAdminView();
      });
    });

    subview.querySelectorAll('.open-ehr-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const patId = e.currentTarget.getAttribute('data-patient-id');
        this.selectedPatientId = patId;
        this.switchTab('patients');
      });
    });
  }

  // --- PATIENTS & EHR ADMIN VIEW ---
  renderPatientsAdminView() {
    const subview = this.container.querySelector('#doctor-subview-content');
    this.clinicalModule = new ClinicalRecordModule('doctor-subview-content', this.selectedPatientId);
    this.clinicalModule.render();
  }

  // --- REPORTS & METRICS ADMIN VIEW ---
  renderReportsAdminView() {
    const subview = this.container.querySelector('#doctor-subview-content');
    const allAppointments = db.getAppointments();
    const allRecords = db.getClinicalRecords();
    const services = db.getServices();

    const appointments = this.selectedDoctorId === 'all'
      ? allAppointments
      : allAppointments.filter(a => a.doctorId === this.selectedDoctorId);

    const records = this.selectedDoctorId === 'all'
      ? allRecords
      : allRecords.filter(r => r.doctorId === this.selectedDoctorId);

    const totalApts = appointments.length;
    const completedApts = appointments.filter(a => a.status === 'completed').length;
    const cancelledApts = appointments.filter(a => a.status === 'cancelled').length;
    const totalIncome = db.getDoctorRevenue(this.selectedDoctorId);
    const completionRate = totalApts > 0 ? Math.round((completedApts / totalApts) * 100) : 0;

    const serviceBreakdown = {};
    services.forEach(s => {
      serviceBreakdown[s.name] = { count: 0, revenue: 0 };
    });

    records.forEach(r => {
      const match = services.find(s => r.diagnosis?.includes(s.name) || r.treatmentApplied?.includes(s.name));
      const sName = match ? match.name : 'Evaluación Odontológica General';
      if (!serviceBreakdown[sName]) serviceBreakdown[sName] = { count: 0, revenue: 0 };
      serviceBreakdown[sName].count += 1;
      serviceBreakdown[sName].revenue += (r.cost || 0);
    });

    subview.innerHTML = `
      <div class="space-y-6">
        <div class="glass-card p-6 rounded-2xl border border-slate-800 space-y-2">
          <h2 class="text-lg font-bold text-white flex items-center gap-2">
            <i data-lucide="bar-chart-3" class="w-5 h-5 text-blue-400"></i> Reporte Estadístico & Rendimiento Clínico
          </h2>
          <p class="text-xs text-slate-400">Análisis de efectividad de atenciones e ingresos acumulados por tipo de tratamiento.</p>
        </div>

        <!-- KPI Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
            <span class="text-xs text-slate-400 font-medium">Citas Atendidas / Completadas</span>
            <div class="text-2xl font-extrabold text-emerald-400 font-mono">${completedApts} / ${totalApts}</div>
            <span class="text-[10px] text-slate-500">Tasa de efectividad: ${completionRate}%</span>
          </div>

          <div class="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
            <span class="text-xs text-slate-400 font-medium">Citas Canceladas</span>
            <div class="text-2xl font-extrabold text-red-400 font-mono">${cancelledApts}</div>
            <span class="text-[10px] text-slate-500">Inasistencias registradas</span>
          </div>

          <div class="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
            <span class="text-xs text-slate-400 font-medium">Ingresos Totales Recaudados</span>
            <div class="text-2xl font-extrabold text-blue-400 font-mono">$${totalIncome.toFixed(2)}</div>
            <span class="text-[10px] text-slate-500">Total facturación atenciones</span>
          </div>
        </div>

        <!-- Revenue by Dental Service -->
        <div class="glass-card p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 class="text-sm font-bold text-white flex items-center gap-2">
            <i data-lucide="pie-chart" class="w-4 h-4 text-blue-400"></i> Desglose de Ingresos por Tratamiento
          </h3>

          <div class="space-y-4">
            ${Object.entries(serviceBreakdown).map(([srvName, data]) => {
              const maxRev = Math.max(...Object.values(serviceBreakdown).map(d => d.revenue), 1);
              const pct = Math.round((data.revenue / maxRev) * 100);
              return `
                <div class="space-y-1.5 text-xs">
                  <div class="flex items-center justify-between text-slate-300 font-medium">
                    <span>${srvName} <span class="text-slate-500">(${data.count} atenciones)</span></span>
                    <span class="font-mono font-bold text-emerald-400">$${data.revenue.toFixed(2)}</span>
                  </div>
                  <div class="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div class="h-full bg-gradient-to-r from-blue-600 via-cyan-400 to-emerald-400 rounded-full transition-all duration-500" style="width: ${Math.max(pct, 4)}%"></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();
  }

  // --- SCHEDULE ADMIN VIEW ---
  renderScheduleAdminView() {
    const subview = this.container.querySelector('#doctor-subview-content');
    const doctors = db.getDoctors();
    const allBlocked = db.getBlockedSchedule();

    const blockedList = this.selectedDoctorId === 'all'
      ? allBlocked
      : allBlocked.filter(b => !b.doctorId || b.doctorId === this.selectedDoctorId);

    subview.innerHTML = `
      <div class="glass-card p-6 rounded-2xl space-y-6 border border-slate-800 max-w-2xl mx-auto">
        <div class="pb-3 border-b border-slate-800">
          <h2 class="text-lg font-bold text-white flex items-center gap-2">
            <i data-lucide="calendar-off" class="w-5 h-5 text-blue-400"></i> Bloqueo de Disponibilidad y Fechas Especiales
          </h2>
          <p class="text-xs text-slate-400">Deshabilita o habilita días de atención para vacaciones, feriados o actividades médicas.</p>
        </div>

        <form id="block-schedule-form" class="space-y-4">
          <div>
            <label class="block text-xs font-medium text-slate-300 mb-1">Médico Afectado</label>
            <select id="block-doctor-select" class="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-xl p-3 focus:outline-none focus:border-blue-500">
              ${doctors.map(d => `
                <option value="${d.id}" ${this.selectedDoctorId === d.id ? 'selected' : ''}>
                  ${d.name} (${d.specialty})
                </option>
              `).join('')}
            </select>
          </div>

          <div>
            <label class="block text-xs font-medium text-slate-300 mb-1">Fecha a Bloquear</label>
            <input 
              type="date" 
              id="block-date-input" 
              min="${new Date().toISOString().split('T')[0]}"
              required 
              class="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-xl p-3 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label class="block text-xs font-medium text-slate-300 mb-1">Motivo del Bloqueo</label>
            <input 
              type="text" 
              id="block-reason-input" 
              placeholder="Ej: Asistencia a Simposio Odontológico, Feriado Nacional..." 
              required 
              class="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-xl p-3 focus:outline-none focus:border-blue-500"
            />
          </div>

          <button type="submit" class="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2">
            <i data-lucide="lock" class="w-4 h-4"></i> Bloquear Fecha Seleccionada
          </button>
        </form>

        <div class="pt-4 border-t border-slate-800 space-y-3">
          <h3 class="text-xs font-bold text-slate-300 uppercase tracking-wider">Fechas Bloqueadas Activas</h3>
          ${blockedList.length === 0 ? `
            <p class="text-xs text-slate-500 italic">No hay fechas deshabilitadas en el calendario para esta vista.</p>
          ` : `
            <div class="space-y-2">
              ${blockedList.map(b => {
                const docObj = doctors.find(d => d.id === b.doctorId);
                return `
                  <div class="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <span class="font-mono text-red-400 font-bold block">${b.date}</span>
                      <span class="text-slate-400 text-[11px]">${docObj ? docObj.name : 'Todos los doctores'} • ${b.reason}</span>
                    </div>
                    <button data-date="${b.date}" data-doc-id="${b.doctorId || ''}" class="unblock-btn px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg border border-slate-700 transition">
                      Desbloquear
                    </button>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();

    subview.querySelector('#block-schedule-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const targetDocId = subview.querySelector('#block-doctor-select').value;
      const date = subview.querySelector('#block-date-input').value;
      const reason = subview.querySelector('#block-reason-input').value;
      db.addBlockedSchedule(targetDocId, date, reason);
      alert('🚫 Fecha bloqueada correctamente en la agenda del profesional.');
      this.renderScheduleAdminView();
    });

    subview.querySelectorAll('.unblock-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const date = e.currentTarget.getAttribute('data-date');
        const docId = e.currentTarget.getAttribute('data-doc-id');
        db.removeBlockedSchedule(date, docId || null);
        alert('🔓 Fecha desbloqueada correctamente. Horarios disponibles de nuevo.');
        this.renderScheduleAdminView();
      });
    });
  }

  // --- CUSTOM MODERN COMPLETION MODAL ---
  openCustomCompletionModal(aptId, callback) {
    const apt = db.getAppointments().find(a => a.id === aptId);
    if (!apt) return;

    const services = db.getServices();
    const service = services.find(s => s.id === apt.serviceId);
    const defaultCost = service ? service.price : 60.00;

    let modalContainer = document.getElementById('doctor-modal-mount');
    if (!modalContainer) {
      modalContainer = document.createElement('div');
      modalContainer.id = 'doctor-modal-mount';
      document.body.appendChild(modalContainer);
    }

    modalContainer.innerHTML = `
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
        <div class="glass-card w-full max-w-lg p-6 md:p-8 rounded-3xl space-y-6 shadow-2xl border border-emerald-500/30 bg-slate-900/95">
          <!-- Modal Header -->
          <div class="flex items-center justify-between pb-4 border-b border-slate-800">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-xl shadow-lg shadow-emerald-500/10">
                <i data-lucide="receipt" class="w-6 h-6"></i>
              </div>
              <div>
                <h3 class="text-lg font-extrabold text-white">Finalizar Atención & Registrar Cobro</h3>
                <p class="text-xs text-slate-400">Registrar procedimiento realizado y facturación clínica</p>
              </div>
            </div>
            <button id="close-complete-modal" class="text-slate-400 hover:text-white transition p-1.5 rounded-xl hover:bg-slate-800">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <!-- Patient & Service Summary Card -->
          <div class="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs">
            <div class="flex items-center justify-between">
              <span class="text-slate-400 font-medium">Paciente:</span>
              <span class="font-bold text-white text-sm">${apt.patientName}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-slate-400 font-medium">Motivo Cita / Servicio:</span>
              <span class="font-bold text-blue-400">${apt.serviceName}</span>
            </div>
            <div class="flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-900 pt-2 mt-1">
              <span>📅 Fecha: <strong class="text-slate-300 font-mono">${apt.date} (${apt.time})</strong></span>
              <span>👨‍⚕️ Doctor Atendió: <strong class="text-slate-300">${apt.doctorName}</strong></span>
            </div>
          </div>

          <!-- Direct Single Charge Notice -->
          <div class="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-start gap-2.5">
            <i data-lucide="shield-check" class="w-5 h-5 text-emerald-400 shrink-0 mt-0.5"></i>
            <div>
              <strong class="block font-bold text-emerald-200">Tarifa Única Final (Sin Recargos Adicionales)</strong>
              <span>El valor cobrado a continuación representa el costo total único de la atención médica. No se añadirá ningún cobro adicional al paciente.</span>
            </div>
          </div>

          <!-- Form Inputs -->
          <form id="complete-modal-form" class="space-y-4">
            <div>
              <label class="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">Tratamiento Odontológico Ejecutado *</label>
              <input 
                type="text" 
                id="modal-treat-input" 
                value="${apt.serviceName}"
                required 
                placeholder="Ej: Calza en resina fotocurada, profilaxis..."
                class="w-full bg-slate-950 border border-slate-700 text-slate-200 text-xs rounded-xl p-3 focus:outline-none focus:border-blue-500 font-semibold"
              />
              <div class="mt-2 flex items-center gap-2">
                <input type="checkbox" id="modal-save-catalog-check" class="rounded bg-slate-950 border-slate-700 text-blue-600 focus:ring-blue-500 w-4 h-4" />
                <label for="modal-save-catalog-check" class="text-[11px] text-slate-400 cursor-pointer">
                  Guardar este tratamiento en el catálogo general de la clínica
                </label>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">Monto Total a Cobrar ($ USD) *</label>
              <div class="relative">
                <span class="absolute left-4 top-3 text-emerald-400 font-bold text-lg">$</span>
                <input 
                  type="number" 
                  step="0.01" 
                  id="modal-cost-input" 
                  value="${defaultCost.toFixed(2)}"
                  required 
                  class="w-full bg-slate-950 border border-emerald-500/40 text-emerald-300 text-xl font-extrabold font-mono rounded-xl pl-9 pr-4 py-3 focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
              <span class="text-[11px] text-slate-400 mt-1 block">Tarifa fija acordada sin valores adicionales.</span>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">Diagnóstico y Notas del Procedimiento</label>
              <textarea 
                id="modal-diag-input" 
                rows="2" 
                class="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl p-3 focus:outline-none focus:border-blue-500 placeholder-slate-600"
                placeholder="Ej: Paciente asiste sin dolor. Procedimiento ejecutado satisfactoriamente..."
              >${apt.chiefComplaint ? 'Atención por: ' + apt.chiefComplaint : 'Atención regular completada'}</textarea>
            </div>

            <div class="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
              <button type="button" id="modal-cancel-btn" class="px-4 py-2.5 text-xs font-semibold text-slate-400 hover:text-white transition">
                Cancelar
              </button>
              <button type="submit" class="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-600/30 transition flex items-center gap-2">
                <i data-lucide="check-circle-2" class="w-4 h-4"></i> Finalizar Cita & Registrar Cobro
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();

    const closeModal = () => modalContainer.innerHTML = '';
    modalContainer.querySelector('#close-complete-modal').addEventListener('click', closeModal);
    modalContainer.querySelector('#modal-cancel-btn').addEventListener('click', closeModal);

    modalContainer.querySelector('#complete-modal-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const cost = parseFloat(modalContainer.querySelector('#modal-cost-input').value) || defaultCost;
      const diag = modalContainer.querySelector('#modal-diag-input').value.trim();
      const treat = modalContainer.querySelector('#modal-treat-input').value.trim();
      const saveCatalog = modalContainer.querySelector('#modal-save-catalog-check').checked;

      if (saveCatalog && treat) {
        db.addService({
          name: treat,
          category: 'Atención Médica',
          price: cost,
          durationMin: 45,
          description: `Tratamiento de ${treat} registrado durante la atención del paciente ${apt.patientName}`
        });
      }

      const res = db.completeAppointment(aptId, cost, diag, treat);
      closeModal();
      if (callback) callback(res);
    });
  }

  // --- CUSTOM MODERN RESCHEDULE MODAL ---
  openRescheduleModal(aptId, callback) {
    const apt = db.getAppointments().find(a => a.id === aptId);
    if (!apt) return;

    let modalContainer = document.getElementById('doctor-modal-mount');
    if (!modalContainer) {
      modalContainer = document.createElement('div');
      modalContainer.id = 'doctor-modal-mount';
      document.body.appendChild(modalContainer);
    }

    modalContainer.innerHTML = `
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
        <div class="glass-card w-full max-w-md p-6 rounded-3xl space-y-5 shadow-2xl border border-purple-500/30 bg-slate-900/95">
          <div class="flex items-center justify-between pb-3 border-b border-slate-800">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30 flex items-center justify-center font-bold">
                <i data-lucide="calendar-clock" class="w-5 h-5"></i>
              </div>
              <div>
                <h3 class="text-base font-extrabold text-white">Reprogramar Cita Médica</h3>
                <p class="text-xs text-slate-400">${apt.patientName} • ${apt.serviceName}</p>
              </div>
            </div>
            <button id="close-reschedule-modal" class="text-slate-400 hover:text-white transition">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form id="reschedule-form" class="space-y-4 text-xs">
            <div>
              <label class="block font-bold text-slate-300 uppercase mb-1">Nueva Fecha de Atención</label>
              <input 
                type="date" 
                id="reschedule-date-input" 
                min="${new Date().toISOString().split('T')[0]}"
                value="${apt.date}"
                required 
                class="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl p-3 focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label class="block font-bold text-slate-300 uppercase mb-1">Nueva Franja Horaria</label>
              <select id="reschedule-time-select" class="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl p-3 focus:outline-none focus:border-purple-500 font-mono">
                <option value="08:00" ${apt.time === '08:00' ? 'selected' : ''}>08:00 AM</option>
                <option value="09:00" ${apt.time === '09:00' ? 'selected' : ''}>09:00 AM</option>
                <option value="10:00" ${apt.time === '10:00' ? 'selected' : ''}>10:00 AM</option>
                <option value="11:00" ${apt.time === '11:00' ? 'selected' : ''}>11:00 AM</option>
                <option value="14:00" ${apt.time === '14:00' ? 'selected' : ''}>02:00 PM</option>
                <option value="15:00" ${apt.time === '15:00' ? 'selected' : ''}>03:00 PM</option>
                <option value="16:00" ${apt.time === '16:00' ? 'selected' : ''}>04:00 PM</option>
                <option value="17:00" ${apt.time === '17:00' ? 'selected' : ''}>05:00 PM</option>
              </select>
            </div>

            <div class="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
              <button type="button" id="cancel-reschedule-btn" class="px-4 py-2 font-semibold text-slate-400 hover:text-white transition">
                Cancelar
              </button>
              <button type="submit" class="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl shadow-lg transition flex items-center gap-1.5">
                <i data-lucide="check" class="w-4 h-4"></i> Guardar Nueva Fecha
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();

    const closeModal = () => modalContainer.innerHTML = '';
    modalContainer.querySelector('#close-reschedule-modal').addEventListener('click', closeModal);
    modalContainer.querySelector('#cancel-reschedule-btn').addEventListener('click', closeModal);

    modalContainer.querySelector('#reschedule-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const newDate = modalContainer.querySelector('#reschedule-date-input').value;
      const newTime = modalContainer.querySelector('#reschedule-time-select').value;

      const res = db.rescheduleAppointment(aptId, newDate, newTime);
      closeModal();
      if (callback) callback(res);
    });
  }

  // --- CLINIC SETTINGS VIEW (Doctors & Services CRUD) ---
  renderClinicSettingsView() {
    const subview = this.container.querySelector('#doctor-subview-content');
    if (!subview) return;

    const doctors = db.getDoctors();
    const services = db.getServices();

    subview.innerHTML = `
      <div class="space-y-8 animate-fade-in">
        <!-- Section 1: Doctor Staff Management -->
        <div class="glass-card p-6 md:p-8 rounded-3xl space-y-6 border border-slate-800 bg-slate-900/90">
          <div class="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h2 class="text-xl font-extrabold text-white flex items-center gap-2">
                <i data-lucide="user-plus" class="w-6 h-6 text-blue-400"></i> Odontólogos & Especialistas Médicos
              </h2>
              <p class="text-xs text-slate-400">Registra y gestiona a los doctores de la clínica para la asignación de citas y cobros.</p>
            </div>
            <button id="btn-add-doctor-modal" class="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/20 transition flex items-center gap-2">
              <i data-lucide="plus-circle" class="w-4 h-4"></i> Registrar Nuevo Odontólogo
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            ${doctors.map(d => `
              <div class="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 flex flex-col justify-between">
                <div class="space-y-2">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold text-base">
                      👨‍⚕️
                    </div>
                    <div>
                      <h3 class="text-sm font-extrabold text-white">${d.name}</h3>
                      <p class="text-[11px] text-blue-400 font-semibold">${d.specialty}</p>
                    </div>
                  </div>
                  <div class="text-xs text-slate-400 space-y-1 font-mono">
                    <p>Licencia: <strong class="text-slate-200">${d.licenseNumber || 'N/A'}</strong></p>
                    <p>Correo: <span class="text-slate-300 font-sans">${d.email || 'N/A'}</span></p>
                  </div>
                </div>
                
                <div class="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">Activo</span>
                  ${doctors.length > 1 ? `
                    <button data-id="${d.id}" class="delete-doc-btn text-red-400 hover:text-red-300 font-semibold text-xs flex items-center gap-1 transition">
                      <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Eliminar
                    </button>
                  ` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Section 2: Dental Services & Treatments Management -->
        <div class="glass-card p-6 md:p-8 rounded-3xl space-y-6 border border-slate-800 bg-slate-900/90">
          <div class="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h2 class="text-xl font-extrabold text-white flex items-center gap-2">
                <i data-lucide="stethoscope" class="w-6 h-6 text-emerald-400"></i> Catálogo de Servicios & Tratamientos
              </h2>
              <p class="text-xs text-slate-400">Agrega o edita los tratamientos dentales disponibles para agendamiento público.</p>
            </div>
            <button id="btn-add-service-modal" class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/20 transition flex items-center gap-2">
              <i data-lucide="plus-circle" class="w-4 h-4"></i> Agregar Nuevo Servicio
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            ${services.map(s => `
              <div class="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 flex flex-col justify-between">
                <div class="space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-slate-300 text-[10px] font-bold">${s.category || 'Odontología'}</span>
                    <span class="text-base font-extrabold text-emerald-400 font-mono">$${s.price.toFixed(2)}</span>
                  </div>
                  <h3 class="text-sm font-extrabold text-white">${s.name}</h3>
                  <p class="text-xs text-slate-400">${s.description}</p>
                </div>
                
                <div class="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span class="text-slate-400 font-mono text-[11px]">⏱️ ${s.durationMin} min</span>
                  ${services.length > 1 ? `
                    <button data-id="${s.id}" class="delete-srv-btn text-red-400 hover:text-red-300 font-semibold text-xs flex items-center gap-1 transition">
                      <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Eliminar
                    </button>
                  ` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();

    // Event listeners for Add Doctor Modal
    const addDocBtn = subview.querySelector('#btn-add-doctor-modal');
    if (addDocBtn) addDocBtn.addEventListener('click', () => this.openAddDoctorModal());

    // Event listeners for Add Service Modal
    const addSrvBtn = subview.querySelector('#btn-add-service-modal');
    if (addSrvBtn) addSrvBtn.addEventListener('click', () => this.openAddServiceModal());

    // Event listeners for Delete Doctor
    subview.querySelectorAll('.delete-doc-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        if (confirm('¿Confirma que desea eliminar a este odontólogo?')) {
          db.deleteDoctor(id);
          this.renderClinicSettingsView();
        }
      });
    });

    // Event listeners for Delete Service
    subview.querySelectorAll('.delete-srv-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        if (confirm('¿Confirma que desea eliminar este servicio del catálogo?')) {
          db.deleteService(id);
          this.renderClinicSettingsView();
        }
      });
    });
  }

  openAddDoctorModal() {
    let modalContainer = document.getElementById('doctor-modal-mount');
    if (!modalContainer) {
      modalContainer = document.createElement('div');
      modalContainer.id = 'doctor-modal-mount';
      document.body.appendChild(modalContainer);
    }

    modalContainer.innerHTML = `
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
        <div class="glass-card w-full max-w-md p-6 md:p-8 rounded-3xl space-y-5 shadow-2xl border border-blue-500/40 bg-slate-900/95">
          <div class="flex items-center justify-between pb-3 border-b border-slate-800">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold">
                <i data-lucide="user-plus" class="w-5 h-5"></i>
              </div>
              <h3 class="text-base font-extrabold text-white">Registrar Nuevo Odontólogo</h3>
            </div>
            <button id="close-add-doc-modal" class="text-slate-400 hover:text-white transition">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form id="add-doctor-form" class="space-y-3.5 text-xs">
            <div>
              <label class="block font-bold text-slate-300 mb-1">Nombre Completo con Título *</label>
              <input type="text" id="doc-new-name" required placeholder="Ej: Dr. Fernando Vega" class="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-3 focus:outline-none focus:border-blue-500 font-semibold" />
            </div>

            <div>
              <label class="block font-bold text-slate-300 mb-1">Especialidad Principal *</label>
              <input type="text" id="doc-new-spec" required placeholder="Ej: Ortodoncia & Estética Dental" class="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-3 focus:outline-none focus:border-blue-500" />
            </div>

            <div>
              <label class="block font-bold text-slate-300 mb-1">Número de Licencia / Colegiatura</label>
              <input type="text" id="doc-new-license" placeholder="Ej: MP-89210" class="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-3 focus:outline-none focus:border-blue-500 font-mono" />
            </div>

            <div>
              <label class="block font-bold text-slate-300 mb-1">Correo Electrónico de Contacto</label>
              <input type="email" id="doc-new-email" placeholder="doctor@odontosystem.com" class="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-3 focus:outline-none focus:border-blue-500" />
            </div>

            <div class="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
              <button type="button" id="cancel-add-doc" class="px-4 py-2 font-semibold text-slate-400 hover:text-white transition">Cancelar</button>
              <button type="submit" class="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold rounded-xl shadow-lg transition flex items-center gap-1.5">
                <i data-lucide="plus" class="w-4 h-4"></i> Guardar Odontólogo
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();

    const closeModal = () => modalContainer.innerHTML = '';
    modalContainer.querySelector('#close-add-doc-modal').addEventListener('click', closeModal);
    modalContainer.querySelector('#cancel-add-doc').addEventListener('click', closeModal);

    modalContainer.querySelector('#add-doctor-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = modalContainer.querySelector('#doc-new-name').value.trim();
      const spec = modalContainer.querySelector('#doc-new-spec').value.trim();
      const license = modalContainer.querySelector('#doc-new-license').value.trim();
      const email = modalContainer.querySelector('#doc-new-email').value.trim();

      db.addDoctor({ name, specialty: spec, licenseNumber: license, email });
      closeModal();
      this.render();
    });
  }

  openAddServiceModal() {
    let modalContainer = document.getElementById('doctor-modal-mount');
    if (!modalContainer) {
      modalContainer = document.createElement('div');
      modalContainer.id = 'doctor-modal-mount';
      document.body.appendChild(modalContainer);
    }

    modalContainer.innerHTML = `
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
        <div class="glass-card w-full max-w-md p-6 md:p-8 rounded-3xl space-y-5 shadow-2xl border border-emerald-500/40 bg-slate-900/95">
          <div class="flex items-center justify-between pb-3 border-b border-slate-800">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold">
                <i data-lucide="stethoscope" class="w-5 h-5"></i>
              </div>
              <h3 class="text-base font-extrabold text-white">Agregar Nuevo Servicio Dental</h3>
            </div>
            <button id="close-add-srv-modal" class="text-slate-400 hover:text-white transition">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form id="add-service-form" class="space-y-3.5 text-xs">
            <div>
              <label class="block font-bold text-slate-300 mb-1">Nombre del Tratamiento *</label>
              <input type="text" id="srv-new-name" required placeholder="Ej: Diseño de Sonrisa en Resina" class="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-3 focus:outline-none focus:border-emerald-500 font-semibold" />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block font-bold text-slate-300 mb-1">Categoría</label>
                <input type="text" id="srv-new-cat" placeholder="Ej: Estética" class="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-3 focus:outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label class="block font-bold text-slate-300 mb-1">Precio Estimado ($ USD) *</label>
                <input type="number" step="0.01" id="srv-new-price" required placeholder="150.00" class="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-3 focus:outline-none focus:border-emerald-500 font-mono" />
              </div>
            </div>

            <div>
              <label class="block font-bold text-slate-300 mb-1">Duración Estimada (Minutos)</label>
              <select id="srv-new-duration" class="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-3 focus:outline-none focus:border-emerald-500 font-mono">
                <option value="30">30 Minutos</option>
                <option value="45">45 Minutos</option>
                <option value="60">60 Minutos (1 Hora)</option>
                <option value="90">90 Minutos (1.5 Horas)</option>
                <option value="120">120 Minutos (2 Horas)</option>
              </select>
            </div>

            <div>
              <label class="block font-bold text-slate-300 mb-1">Descripción Breve</label>
              <textarea id="srv-new-desc" rows="2" placeholder="Detalles del procedimiento..." class="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-3 focus:outline-none focus:border-emerald-500"></textarea>
            </div>

            <div class="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
              <button type="button" id="cancel-add-srv" class="px-4 py-2 font-semibold text-slate-400 hover:text-white transition">Cancelar</button>
              <button type="submit" class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl shadow-lg transition flex items-center gap-1.5">
                <i data-lucide="plus" class="w-4 h-4"></i> Guardar Servicio
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();

    const closeModal = () => modalContainer.innerHTML = '';
    modalContainer.querySelector('#close-add-srv-modal').addEventListener('click', closeModal);
    modalContainer.querySelector('#cancel-add-srv').addEventListener('click', closeModal);

    modalContainer.querySelector('#add-service-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = modalContainer.querySelector('#srv-new-name').value.trim();
      const category = modalContainer.querySelector('#srv-new-cat').value.trim();
      const price = modalContainer.querySelector('#srv-new-price').value;
      const durationMin = modalContainer.querySelector('#srv-new-duration').value;
      const description = modalContainer.querySelector('#srv-new-desc').value.trim();

      db.addService({ name, category, price, durationMin, description });
      closeModal();
      this.render();
    });
  }
}
