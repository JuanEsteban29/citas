// pdfExport.js - Clinical EHR Export Engine using jsPDF for OdontoSystem

import { db } from './db.js';

export function exportClinicalRecordPDF(patientId) {
  const patient = db.getPatientById(patientId);
  if (!patient) {
    alert('No se encontró información del paciente.');
    return;
  }

  const clinicalRecords = db.getClinicalRecords(patientId);
  const odontogram = db.getOdontogram(patientId);

  const { jsPDF } = window.jspdf || {};

  if (!jsPDF) {
    alert('Librería de exportación PDF no cargada aún. Por favor verifique la conexión a internet.');
    return;
  }

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const primaryColor = [37, 99, 235]; // #2563eb
  const darkSlate = [15, 23, 42];    // #0f172a
  const lightGray = [241, 245, 249]; // #f1f5f9
  const textGray = [71, 85, 105];    // #475569

  let y = 15;

  // --- HEADER ---
  doc.setFillColor(...darkSlate);
  doc.rect(0, 0, 210, 32, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('CLÍNICA ODONTOLÓGICA ODONTOSYSTEM', 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text('Historia Clínica Electrónica Odontológica & Odontograma FDI', 14, 21);
  doc.text(`Fecha de Emisión: ${new Date().toLocaleDateString('es-ES')}`, 140, 21);

  y = 40;

  // --- PATIENT PROFILE BOX ---
  doc.setFillColor(...lightGray);
  doc.roundedRect(14, y, 182, 38, 3, 3, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(14, y, 182, 38, 3, 3, 'D');

  doc.setTextColor(...darkSlate);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`PACIENTE: ${patient.name.toUpperCase()}`, 18, y + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...textGray);
  doc.text(`Identificación (DNI/Cédula): ${patient.identificationId}`, 18, y + 15);
  doc.text(`Teléfono: ${patient.phone}`, 18, y + 21);
  doc.text(`Fecha Nacimiento: ${patient.birthDate} (${getAge(patient.birthDate)} años)`, 18, y + 27);
  doc.text(`Dirección: ${patient.address || 'No especificada'}`, 18, y + 33);

  doc.text(`Email: ${patient.email}`, 105, y + 15);
  doc.text(`Tipo de Sangre: ${patient.medicalBackground?.bloodType || 'N/A'}`, 105, y + 21);
  doc.text(`Contacto Emergencia: ${patient.medicalBackground?.emergencyContact || 'N/A'}`, 105, y + 27);

  y += 46;

  // --- MEDICAL BACKGROUND ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...primaryColor);
  doc.text('1. ANTECEDENTES MÉDICOS Y ALERGIAS', 14, y);
  doc.line(14, y + 1.5, 196, y + 1.5);

  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...darkSlate);
  
  const allergies = (patient.medicalBackground?.allergies || []).join(', ') || 'Ninguna registrada';
  const systemic = (patient.medicalBackground?.systemicDiseases || []).join(', ') || 'Ninguna registrada';
  const meds = (patient.medicalBackground?.medications || []).join(', ') || 'Ninguno';

  doc.text(`• Alergias Medicamentosas: ${allergies}`, 18, y);
  doc.text(`• Enfermedades Sistémicas: ${systemic}`, 18, y + 6);
  doc.text(`• Medicamentos Actuales: ${meds}`, 18, y + 12);

  y += 20;

  // --- ODONTOGRAM SUMMARY ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...primaryColor);
  doc.text('2. RESUMEN DEL ODONTOGRAMA (PIEZAS DENTALES AFECTADAS)', 14, y);
  doc.line(14, y + 1.5, 196, y + 1.5);

  y += 7;
  const toothEntries = Object.entries(odontogram);

  if (toothEntries.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(...textGray);
    doc.text('Todas las piezas dentales figuran como sanas en el odontograma actual.', 18, y);
    y += 8;
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setFillColor(226, 232, 240);
    doc.rect(14, y, 182, 6, 'F');
    doc.setTextColor(...darkSlate);
    doc.text('Diente #', 18, y + 4.5);
    doc.text('Condición / Hallazgo', 45, y + 4.5);
    doc.text('Notas Clínicas', 110, y + 4.5);
    y += 7;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);

    toothEntries.forEach(([toothNum, data]) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.setTextColor(...darkSlate);
      doc.text(`#${toothNum}`, 18, y);
      doc.text(getConditionLabel(data.condition), 45, y);
      doc.setTextColor(...textGray);
      doc.text(data.notes || '-', 110, y);
      y += 5.5;
    });
  }

  y += 6;

  // --- CLINICAL CONSULTATION HISTORY ---
  if (y > 250) {
    doc.addPage();
    y = 20;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...primaryColor);
  doc.text('3. HISTORIAL DE CONSULTAS Y TRATAMIENTOS', 14, y);
  doc.line(14, y + 1.5, 196, y + 1.5);

  y += 8;

  if (clinicalRecords.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(...textGray);
    doc.text('No hay registros de consultas clínicas grabadas previamente.', 18, y);
  } else {
    clinicalRecords.forEach((rec, idx) => {
      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      doc.setFillColor(...lightGray);
      doc.roundedRect(14, y, 182, 32, 2, 2, 'F');
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(14, y, 182, 32, 2, 2, 'D');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...darkSlate);
      doc.text(`Consulta del ${rec.date} - ${rec.doctorName}`, 18, y + 6);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(...textGray);

      const diagText = doc.splitTextToSize(`Diagnóstico: ${rec.diagnosis}`, 174);
      doc.text(diagText, 18, y + 12);

      const treatText = doc.splitTextToSize(`Tratamiento: ${rec.treatmentApplied}`, 174);
      doc.text(treatText, 18, y + 18);

      if (rec.prescriptions) {
        doc.text(`Receta: ${rec.prescriptions}`, 18, y + 24);
      }

      y += 36;
    });
  }

  // --- FOOTER SIGNATURE ---
  if (y > 240) {
    doc.addPage();
    y = 20;
  } else {
    y += 10;
  }

  doc.setDrawColor(148, 163, 184);
  doc.line(130, y + 20, 190, y + 20);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...textGray);
  doc.text('Firma y Sello del Odontólogo', 137, y + 24);

  doc.save(`Historia_Clinica_${patient.name.replace(/\s+/g, '_')}_${patient.identificationId}.pdf`);
}

function getAge(birthDateStr) {
  if (!birthDateStr) return '-';
  const birth = new Date(birthDateStr);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

function getConditionLabel(cond) {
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
