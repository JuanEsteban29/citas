// odontogram.js - FDI 32-Teeth Interactive Visual Odontogram Component for OdontoSystem

import { db } from './db.js';

export class OdontogramComponent {
  constructor(containerId, patientId, isEditable = true) {
    this.container = document.getElementById(containerId);
    this.patientId = patientId;
    this.isEditable = isEditable;
    this.selectedTooth = null;
  }

  render() {
    if (!this.container) return;
    const odontogramData = db.getOdontogram(this.patientId);

    // FDI Quadrants
    const q1 = [18, 17, 16, 15, 14, 13, 12, 11];
    const q2 = [21, 22, 23, 24, 25, 26, 27, 28];
    const q4 = [48, 47, 46, 45, 44, 43, 42, 41];
    const q3 = [31, 32, 33, 34, 35, 36, 37, 38];

    this.container.innerHTML = `
      <div class="space-y-6">
        <!-- Legend Bar -->
        <div class="flex flex-wrap items-center justify-between gap-3 p-3 glass-card rounded-xl text-xs">
          <span class="font-semibold text-slate-300 flex items-center gap-1.5">
            <i data-lucide="info" class="w-4 h-4 text-blue-400"></i> Leyenda del Odontograma (FDI):
          </span>
          <div class="flex flex-wrap items-center gap-3">
            <div class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-sky-400"></span> Sano</div>
            <div class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-red-500"></span> Caries</div>
            <div class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-blue-600"></span> Obturado / Resina</div>
            <div class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-purple-500"></span> Endodoncia</div>
            <div class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-yellow-500"></span> Corona</div>
            <div class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-emerald-500"></span> Implante</div>
            <div class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-full bg-slate-500"></span> Ausente / Extraído</div>
          </div>
        </div>

        <!-- Dental Arch Chart -->
        <div class="p-4 glass-card rounded-2xl overflow-x-auto space-y-6">
          <!-- Maxillary Arch (Upper Teeth) -->
          <div>
            <div class="text-xs font-bold text-center text-blue-400 tracking-wider mb-2 uppercase">Maxilar Superior (Arcada Superior)</div>
            <div class="flex justify-center items-center gap-2 md:gap-3">
              <!-- Q1 -->
              <div class="flex gap-1 md:gap-2 bg-slate-800/40 p-2 rounded-xl border border-slate-700/50">
                ${q1.map(t => this.renderToothCard(t, odontogramData[t])).join('')}
              </div>
              <!-- Midline divider -->
              <div class="w-0.5 h-16 bg-blue-500/40 rounded-full"></div>
              <!-- Q2 -->
              <div class="flex gap-1 md:gap-2 bg-slate-800/40 p-2 rounded-xl border border-slate-700/50">
                ${q2.map(t => this.renderToothCard(t, odontogramData[t])).join('')}
              </div>
            </div>
          </div>

          <!-- Mandibular Arch (Lower Teeth) -->
          <div>
            <div class="flex justify-center items-center gap-2 md:gap-3">
              <!-- Q4 -->
              <div class="flex gap-1 md:gap-2 bg-slate-800/40 p-2 rounded-xl border border-slate-700/50">
                ${q4.map(t => this.renderToothCard(t, odontogramData[t])).join('')}
              </div>
              <!-- Midline divider -->
              <div class="w-0.5 h-16 bg-blue-500/40 rounded-full"></div>
              <!-- Q3 -->
              <div class="flex gap-1 md:gap-2 bg-slate-800/40 p-2 rounded-xl border border-slate-700/50">
                ${q3.map(t => this.renderToothCard(t, odontogramData[t])).join('')}
              </div>
            </div>
            <div class="text-xs font-bold text-center text-blue-400 tracking-wider mt-2 uppercase">Mandíbula (Arcada Inferior)</div>
          </div>
        </div>
      </div>

      <!-- Tooth Modal Container -->
      <div id="tooth-modal-container"></div>
    `;

    if (window.lucide) {
      window.lucide.createIcons();
    }

    this.attachEvents();
  }

  renderToothCard(toothNum, toothState) {
    const condition = toothState ? toothState.condition : 'healthy';
    const notes = toothState ? toothState.notes : '';

    const conditionClasses = {
      healthy: 'border-sky-500/30 text-sky-400 bg-sky-500/10',
      cavity: 'border-red-500/50 text-red-400 bg-red-500/20 ring-2 ring-red-500/30',
      restored: 'border-blue-500/50 text-blue-300 bg-blue-600/20',
      missing: 'border-slate-600 text-slate-500 bg-slate-800/50 opacity-40 line-through',
      endodontics: 'border-purple-500/50 text-purple-300 bg-purple-500/20',
      crown: 'border-yellow-500/50 text-yellow-300 bg-yellow-500/20',
      implant: 'border-emerald-500/50 text-emerald-300 bg-emerald-500/20'
    };

    const conditionIcons = {
      healthy: 'check-circle-2',
      cavity: 'alert-triangle',
      restored: 'shield',
      missing: 'x-circle',
      endodontics: 'activity',
      crown: 'crown',
      implant: 'anchor'
    };

    return `
      <div 
        data-tooth="${toothNum}"
        class="tooth-card flex flex-col items-center justify-between w-9 md:w-11 h-20 md:h-24 p-1.5 rounded-lg border text-center transition-all ${conditionClasses[condition] || conditionClasses.healthy}"
        title="Diente ${toothNum}: ${this.getConditionLabel(condition)}${notes ? ' - ' + notes : ''}"
      >
        <span class="text-[10px] md:text-xs font-bold font-mono tracking-tight">${toothNum}</span>
        
        <!-- SVG Graphic Representation of Tooth Surfaces -->
        <svg class="w-6 h-6 md:w-8 md:h-8" viewBox="0 0 40 40">
          <!-- Outer Crown -->
          <rect x="5" y="5" width="30" height="30" rx="4" class="tooth-surface condition-${condition}" stroke-width="2" />
          <!-- Inner Occlusal Surface -->
          <rect x="13" y="13" width="14" height="14" rx="2" fill="rgba(15, 23, 42, 0.4)" stroke="rgba(255,255,255,0.2)" stroke-width="1" />
        </svg>

        <span class="text-[9px] font-medium truncate max-w-full">
          <i data-lucide="${conditionIcons[condition]}" class="w-3 h-3 inline-block"></i>
        </span>
      </div>
    `;
  }

  getConditionLabel(cond) {
    const labels = {
      healthy: 'Sano',
      cavity: 'Caries activa',
      restored: 'Obturado / Resina',
      missing: 'Ausente / Extraído',
      endodontics: 'Endodoncia',
      crown: 'Corona',
      implant: 'Implante'
    };
    return labels[cond] || cond;
  }

  attachEvents() {
    const toothCards = this.container.querySelectorAll('.tooth-card');
    toothCards.forEach(card => {
      card.addEventListener('click', () => {
        if (!this.isEditable) return;
        const toothNum = parseInt(card.getAttribute('data-tooth'));
        this.openToothModal(toothNum);
      });
    });
  }

  openToothModal(toothNum) {
    const odontogramData = db.getOdontogram(this.patientId);
    const currentData = odontogramData[toothNum] || { condition: 'healthy', notes: '' };

    const modalContainer = this.container.querySelector('#tooth-modal-container');
    modalContainer.innerHTML = `
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
        <div class="glass-card w-full max-w-md p-6 rounded-2xl space-y-5 shadow-2xl border border-slate-700/80">
          <div class="flex items-center justify-between pb-3 border-b border-slate-700">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-blue-600/30 text-blue-400 border border-blue-500/40 flex items-center justify-center font-extrabold text-lg font-mono">
                ${toothNum}
              </div>
              <div>
                <h3 class="text-base font-bold text-white">Editar Diente #${toothNum}</h3>
                <p class="text-xs text-slate-400">Sistema Internacional FDI</p>
              </div>
            </div>
            <button id="close-tooth-modal" class="text-slate-400 hover:text-white transition">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="space-y-4">
            <div>
              <label class="block text-xs font-medium text-slate-300 mb-2">Diagnóstico / Condición Clínica</label>
              <select id="tooth-condition-select" class="w-full bg-slate-900/90 border border-slate-700 text-slate-200 text-sm rounded-xl p-3 focus:outline-none focus:border-blue-500">
                <option value="healthy" ${currentData.condition === 'healthy' ? 'selected' : ''}>🔵 Sano</option>
                <option value="cavity" ${currentData.condition === 'cavity' ? 'selected' : ''}>🔴 Caries Activa</option>
                <option value="restored" ${currentData.condition === 'restored' ? 'selected' : ''}>🔷 Obturado / Resina</option>
                <option value="endodontics" ${currentData.condition === 'endodontics' ? 'selected' : ''}>🟣 Endodoncia / Conducto</option>
                <option value="crown" ${currentData.condition === 'crown' ? 'selected' : ''}>🟡 Corona / Prótesis</option>
                <option value="implant" ${currentData.condition === 'implant' ? 'selected' : ''}>🟢 Implante Dental</option>
                <option value="missing" ${currentData.condition === 'missing' ? 'selected' : ''}>⚪ Ausente / Extraído</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-medium text-slate-300 mb-2">Observaciones / Caras Afectadas (Ocusal, Mesial, Distal)</label>
              <textarea id="tooth-notes-input" rows="3" class="w-full bg-slate-900/90 border border-slate-700 text-slate-200 text-sm rounded-xl p-3 focus:outline-none focus:border-blue-500 placeholder-slate-500" placeholder="Ej: Caries profunda en cara ocusal, sensibilidad al frío...">${currentData.notes || ''}</textarea>
            </div>
          </div>

          <div class="flex items-center justify-end gap-3 pt-3 border-t border-slate-700/60">
            <button id="cancel-tooth-modal" class="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white rounded-xl hover:bg-slate-800 transition">
              Cancelar
            </button>
            <button id="save-tooth-btn" class="px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-lg shadow-blue-600/30 transition flex items-center gap-1.5">
              <i data-lucide="check" class="w-4 h-4"></i> Guardar Cambios
            </button>
          </div>
        </div>
      </div>
    `;

    if (window.lucide) {
      window.lucide.createIcons();
    }

    const closeModal = () => modalContainer.innerHTML = '';
    modalContainer.querySelector('#close-tooth-modal').addEventListener('click', closeModal);
    modalContainer.querySelector('#cancel-tooth-modal').addEventListener('click', closeModal);

    modalContainer.querySelector('#save-tooth-btn').addEventListener('click', () => {
      const condition = modalContainer.querySelector('#tooth-condition-select').value;
      const notes = modalContainer.querySelector('#tooth-notes-input').value.trim();

      db.updateToothCondition(this.patientId, toothNum, condition, notes);
      closeModal();
      this.render();
    });
  }
}
