// app.js - Main Application Orchestrator & Role Router for OdontoSystem

import { db } from './db.js';
import { PatientModule } from './patientModule.js';
import { DoctorModule } from './doctorModule.js';

class App {
  constructor() {
    this.currentUser = db.getCurrentUser();
    this.patientModule = null;
    this.doctorModule = null;
  }

  init() {
    this.renderHeader();
    this.renderActiveModule();
    this.attachGlobalEvents();
    this.checkUrlAdminParam();
  }

  checkUrlAdminParam() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('admin') || urlParams.get('mode') === 'admin') {
      this.openAdminPinModal();
    }
  }

  renderHeader() {
    const headerEl = document.getElementById('app-header');
    if (!headerEl) return;

    this.currentUser = db.getCurrentUser();
    const isDoctor = this.currentUser ? this.currentUser.role === 'doctor' : false;

    headerEl.innerHTML = `
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
        <!-- Brand / Logo -->
        <div class="flex items-center gap-3 cursor-pointer" id="brand-logo">
          <div class="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 p-0.5 shadow-lg shadow-blue-500/30 flex items-center justify-center">
            <div class="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-blue-400">
              <i data-lucide="tooth" class="w-5 h-5"></i>
            </div>
          </div>
          <div>
            <span class="text-lg font-extrabold tracking-tight text-white font-heading">
              Odonto<span class="text-blue-400">System</span>
            </span>
            <span class="block text-[10px] text-slate-400 font-medium tracking-wide">CLÍNICA DENTAL DIGITAL</span>
          </div>
        </div>

        <!-- Right Side Header Status & Controls -->
        <div class="flex items-center gap-3">
          ${isDoctor ? `
            <div class="flex items-center gap-2">
              <span class="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-bold flex items-center gap-1.5">
                <i data-lucide="user-cog" class="w-3.5 h-3.5 text-purple-400"></i> Panel Médico Activo
              </span>
              <button 
                id="btn-exit-admin"
                class="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded-xl border border-slate-700 transition flex items-center gap-1.5"
                title="Salir del modo administración"
              >
                <i data-lucide="log-out" class="w-3.5 h-3.5 text-red-400"></i> Salir de Admin
              </button>
            </div>
          ` : `
            <span class="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-semibold flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Portal Público de Citas
            </span>
          `}
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();

    const brandLogo = headerEl.querySelector('#brand-logo');
    if (brandLogo) {
      brandLogo.addEventListener('click', () => {
        this.renderActiveModule();
      });
    }

    const exitBtn = headerEl.querySelector('#btn-exit-admin');
    if (exitBtn) {
      exitBtn.addEventListener('click', () => {
        this.currentUser = db.setCurrentRole('patient');
        this.renderHeader();
        this.renderActiveModule();
      });
    }
  }

  renderActiveModule() {
    const container = document.getElementById('app-main-content');
    if (!container) return;

    this.currentUser = db.getCurrentUser();
    const isDoctor = this.currentUser ? this.currentUser.role === 'doctor' : false;

    if (!isDoctor) {
      container.innerHTML = `<div id="patient-module-container"></div>`;
      this.patientModule = new PatientModule('patient-module-container');
      this.patientModule.render();
    } else {
      container.innerHTML = `<div id="doctor-module-container"></div>`;
      this.doctorModule = new DoctorModule('doctor-module-container');
      this.doctorModule.render();
    }
  }

  attachGlobalEvents() {
    // Discrete Footer Admin Access Link Listener
    const footerBtn = document.getElementById('btn-admin-access');
    if (footerBtn) {
      footerBtn.addEventListener('click', () => {
        this.openAdminPinModal();
      });
    }

    window.addEventListener('storage', () => {
      this.currentUser = db.getCurrentUser();
      this.renderActiveModule();
    });
  }

  openAdminPinModal() {
    let modalContainer = document.getElementById('doctor-modal-mount');
    if (!modalContainer) {
      modalContainer = document.createElement('div');
      modalContainer.id = 'doctor-modal-mount';
      document.body.appendChild(modalContainer);
    }

    modalContainer.innerHTML = `
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
        <div class="glass-card w-full max-w-md p-6 md:p-8 rounded-3xl space-y-5 shadow-2xl border border-purple-500/40 bg-slate-900/95">
          <div class="flex items-center justify-between pb-3 border-b border-slate-800">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30 flex items-center justify-center font-bold">
                <i data-lucide="lock" class="w-5 h-5"></i>
              </div>
              <div>
                <h3 class="text-base font-extrabold text-white">Acceso Restringido al Personal Médico</h3>
                <p class="text-xs text-slate-400">Área exclusiva para odontólogos y administración</p>
              </div>
            </div>
            <button id="close-pin-modal" class="text-slate-400 hover:text-white transition">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form id="admin-pin-form" class="space-y-4 text-xs">
            <div>
              <label class="block font-bold text-slate-300 mb-1.5 uppercase tracking-wider">Clave / PIN de Administrador *</label>
              <input 
                type="password" 
                id="admin-pin-input" 
                placeholder="Ingresa la clave (Ej: 1234)" 
                required 
                autofocus
                class="w-full bg-slate-950 border border-slate-700 text-white text-base rounded-xl p-3 focus:outline-none focus:border-purple-500 font-mono tracking-widest"
              />
              <span class="text-[10px] text-slate-500 mt-1 block">Clave por defecto de prueba: <strong class="text-purple-300 font-mono">1234</strong> o <strong class="text-purple-300 font-mono">admin</strong></span>
            </div>

            <div class="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
              <button type="button" id="cancel-pin-btn" class="px-4 py-2 font-semibold text-slate-400 hover:text-white transition">
                Cancelar
              </button>
              <button type="submit" class="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-extrabold rounded-xl shadow-lg shadow-purple-600/30 transition flex items-center gap-1.5">
                <i data-lucide="key-round" class="w-4 h-4"></i> Ingresar al Panel Médico
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    if (window.lucide) window.lucide.createIcons();

    const closeModal = () => modalContainer.innerHTML = '';
    modalContainer.querySelector('#close-pin-modal').addEventListener('click', closeModal);
    modalContainer.querySelector('#cancel-pin-btn').addEventListener('click', closeModal);

    modalContainer.querySelector('#admin-pin-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const pin = modalContainer.querySelector('#admin-pin-input').value.trim();
      if (pin === '1234' || pin.toLowerCase() === 'admin' || pin.toLowerCase() === 'odontosystem') {
        closeModal();
        this.currentUser = db.setCurrentRole('doctor');
        this.renderHeader();
        this.renderActiveModule();
      } else {
        alert('❌ Clave de acceso incorrecta. Acceso restringido únicamente al personal autorizado.');
      }
    });
  }
}

// Auto Initialize safely
const startApp = () => {
  try {
    const app = new App();
    app.init();
  } catch (err) {
    console.error('Error starting OdontoSystem App:', err);
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startApp);
} else {
  startApp();
}
