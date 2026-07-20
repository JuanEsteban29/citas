// clinicalRecord.js - Comprehensive Patient EHR & Consultation Logger for OdontoSystem

import { db } from './db.js';
import { OdontogramComponent } from './odontogram.js';
import { exportClinicalRecordPDF } from './pdfExport.js';

export class ClinicalRecordModule {
  constructor(containerId, initialPatientId = null) {
    this.container = document.getElementById(containerId);
    this.selectedPatientId = initialPatientId || 'pat-1';
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="space-y-6">
        <!-- Patient Selector & Search Header -->
        <div class="glass-card p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4 border border-slate-800">
          <div class="flex items-center gap-3 w-full sm:w-auto">
            <label class="text-xs font-bold text-slate-400 uppercase tracking-wider">Seleccionar Paciente:</label>
            <select id="ehr-patient-select" class="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl p-2.5 focus:outline-none focus:border-blue-500 font-semibold">
              ${db.getPatients().map(p => `
                <option value="${p.id}" ${p.id === this.selectedPatientId ? 'selected' : ''}>
                  ${p.name} - DNI: ${p.identificationId}
                </option>
              `).join('')}
            </select>
          </div>

          <div class="flex items-center gap-2">
            <button id="btn-export-pdf" class="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-rose-600/20 transition flex items-center gap-2">
              <i data-lucide="file-text" class="w-4 h-4"></i> Exportar Historia Clínica (PDF)
            </button>
          </div>
        </div>

        <!-- EHR Main Layout -->
        <div id="ehr-patient-details"></div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();

    this.attachEvents();
    this.renderPatientEHR();
  }

  attachEvents() {
    const select = this.container.querySelector('#ehr-patient-select');
    if (select) {
      select.addEventListener('change', (e) => {
        this.selectedPatientId = e.target.value;
        this.renderPatientEHR();
      });
    }

    const pdfBtn = this.container.querySelector('#btn-export-pdf');
    if (pdfBtn) {
      pdfBtn.addEventListener('click', () => {
        exportClinicalRecordPDF(this.selectedPatientId);
      });
    }
  }

  renderPatientsList(query) {
    const filtered = db.searchPatients(query);
    const select = this.container.querySelector('#ehr-patient-select');
    if (select && filtered.length > 0) {
      this.selectedPatientId = filtered[0].id;
      select.value = this.selectedPatientId;
      this.renderPatientEHR();
    }
  }

  renderPatientEHR() {
    const detailsContainer = this.container.querySelector('#ehr-patient-details');
    const patient = db.getPatientById(this.selectedPatientId);
    const records = db.getClinicalRecords(this.selectedPatientId);

    if (!patient) {
      detailsContainer.innerHTML = `<p class="text-slate-400">Paciente no encontrado.</p>`;
      return;
    }

    const bg = patient.medicalBackground || {};
    const allergiesList = (bg.allergies || []).join(', ') || 'Ninguna registrada';
    const systemicList = (bg.systemicDiseases || []).join(', ') || 'Ninguna';

    detailsContainer.innerHTML = `
      <div class="space-y-6">
        <!-- Patient Info Summary Card -->
        <div class="glass-card p-6 rounded-3xl space-y-4 border border-slate-800 bg-slate-900/60">
          <div class="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800">
            <div class="flex items-center gap-4">
              <div class="w-14 h-14 rounded-2xl bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-extrabold text-2xl">
                ${patient.name.charAt(0)}
              </div>
              <div>
                <h2 class="text-xl font-extrabold text-white">${patient.name}</h2>
                <p class="text-xs text-slate-400 font-mono">DNI/Cédula: ${patient.identificationId} • Tel: ${patient.phone}</p>
                <p class="text-xs text-slate-400">Nacimiento: ${patient.birthDate} (${patient.gender})</p>
              </div>
            </div>

            <!-- Allergy Alert Badge -->
            <div class="px-4 py-2 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-1">
              <span class="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1">
                <i data-lucide="alert-triangle" class="w-3.5 h-3.5"></i> Alergias y Alertas Médicas:
              </span>
              <p class="text-xs font-semibold text-amber-200">${allergiesList}</p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <span class="text-slate-500 block">Enfermedades Sistémicas:</span>
              <span class="font-medium text-slate-200">${systemicList}</span>
            </div>
            <div>
              <span class="text-slate-500 block">Tipo de Sangre:</span>
              <span class="font-medium text-slate-200 font-mono">${bg.bloodType || 'N/A'}</span>
            </div>
            <div>
              <span class="text-slate-500 block">Contacto de Emergencia:</span>
              <span class="font-medium text-slate-200">${bg.emergencyContact || 'No especificado'}</span>
            </div>
          </div>
        </div>

        <!-- Interactive Odontogram Section -->
        <div class="space-y-3">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <i data-lucide="activity" class="w-5 h-5 text-blue-400"></i> Odontograma Clínico Interactivo (FDI)
          </h3>
          <div id="odontogram-mount-point"></div>
        </div>

        <!-- New Consultation Logger & History -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Consultation Logger Form -->
          <div class="lg:col-span-1 glass-card p-6 rounded-3xl space-y-4 border border-slate-800">
            <h3 class="text-sm font-bold text-white flex items-center gap-2 pb-2 border-b border-slate-800">
              <i data-lucide="plus-circle" class="w-4 h-4 text-blue-400"></i> Registrar Nueva Consulta
            </h3>

            <form id="new-consultation-form" class="space-y-3 text-xs">
              <div>
                <label class="block text-slate-300 font-medium mb-1">Médico / Odontólogo Tratante</label>
                <select id="consultation-doctor-select" class="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-xl p-2.5 focus:outline-none focus:border-blue-500 font-semibold">
                  ${db.getDoctors().map(d => `
                    <option value="${d.id}">${d.name} (${d.specialty.split('&')[0]})</option>
                  `).join('')}
                </select>
              </div>

              <div>
                <label class="block text-slate-300 font-medium mb-1">Diagnóstico Médico</label>
                <textarea 
                  id="diag-input" 
                  rows="2" 
                  required 
                  class="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-xl p-2.5 focus:outline-none focus:border-blue-500 placeholder-slate-500"
                  placeholder="Ej: Caries oclusal en Diente 46..."
                ></textarea>
              </div>

              <div>
                <label class="block text-slate-300 font-medium mb-1">Tratamiento Aplicado</label>
                <textarea 
                  id="treat-input" 
                  rows="2" 
                  required 
                  class="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-xl p-2.5 focus:outline-none focus:border-blue-500 placeholder-slate-500"
                  placeholder="Ej: Obturación con resina fotocurada..."
                ></textarea>
              </div>

              <div>
                <label class="block text-slate-300 font-medium mb-1">Receta / Medicación</label>
                <input 
                  type="text" 
                  id="rx-input" 
                  class="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-xl p-2.5 focus:outline-none focus:border-blue-500 placeholder-slate-500"
                  placeholder="Ej: Amoxicilina 500mg c/8h..."
                />
              </div>

              <div>
                <label class="block text-slate-300 font-medium mb-1">Costo de la Consulta ($ USD)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  id="cost-input" 
                  required 
                  class="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded-xl p-2.5 focus:outline-none focus:border-blue-500 font-mono font-bold text-emerald-400"
                  placeholder="50.00"
                />
              </div>

              <button type="submit" class="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-600/30 transition flex items-center justify-center gap-1.5 pt-2">
                <i data-lucide="save" class="w-4 h-4"></i> Guardar Consulta & Sumar a Caja
              </button>
            </form>
          </div>

          <!-- History Timeline -->
          <div class="lg:col-span-2 glass-card p-6 rounded-3xl space-y-4 border border-slate-800">
            <h3 class="text-sm font-bold text-white flex items-center gap-2 pb-2 border-b border-slate-800">
              <i data-lucide="history" class="w-4 h-4 text-blue-400"></i> Evolución de Consultas Previas (${records.length})
            </h3>

            ${records.length === 0 ? `
              <p class="text-xs text-slate-500 italic p-4 text-center">No hay registros de atenciones clínicas previas para este paciente.</p>
            ` : `
              <div class="space-y-4">
                ${records.map(r => `
                  <div class="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
                    <div class="flex items-center justify-between text-xs pb-2 border-b border-slate-800">
                      <span class="font-bold text-blue-400 flex items-center gap-1">
                        <i data-lucide="calendar" class="w-3.5 h-3.5"></i> ${r.date}
                      </span>
                      <span class="text-slate-300 font-semibold flex items-center gap-1">
                        <i data-lucide="stethoscope" class="w-3.5 h-3.5 text-blue-400"></i> ${r.doctorName || 'Doctor Asignado'}
                      </span>
                      <span class="font-mono text-emerald-400 font-extrabold text-sm">$${(r.cost || 0).toFixed(2)}</span>
                    </div>

                    <div class="text-xs space-y-1">
                      <p><span class="font-semibold text-slate-300">Diagnóstico:</span> <span class="text-slate-400">${r.diagnosis}</span></p>
                      <p><span class="font-semibold text-slate-300">Tratamiento:</span> <span class="text-slate-400">${r.treatmentApplied}</span></p>
                      ${r.prescriptions ? `<p><span class="font-semibold text-slate-300">Receta:</span> <span class="text-amber-300/90">${r.prescriptions}</span></p>` : ''}
                    </div>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();

    // Mount Odontogram Component
    const odontogramComp = new OdontogramComponent('odontogram-mount-point', this.selectedPatientId, true);
    odontogramComp.render();

    // Consultation Logger submit handler
    const form = detailsContainer.querySelector('#new-consultation-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const docSelect = form.querySelector('#consultation-doctor-select');
      const targetDocId = docSelect.value;
      const targetDocObj = db.getDoctors().find(d => d.id === targetDocId);

      const diag = form.querySelector('#diag-input').value.trim();
      const treat = form.querySelector('#treat-input').value.trim();
      const rx = form.querySelector('#rx-input').value.trim();
      db.addClinicalRecord({
        patientId: this.selectedPatientId,
        doctorId: targetDocId,
        doctorName: targetDocObj ? targetDocObj.name : 'Dr. Alejandro Morales',
        diagnosis: diag,
        treatmentApplied: treat,
        prescriptions: rx,
        cost: cost
      });

      alert(`✅ Consulta registrada para ${targetDocObj?.name}.\n$${cost.toFixed(2)} ingresados a la caja del médico y la clínica.`);
      this.renderPatientEHR();
    });
  }
}
