// Inicializar iconos Lucide al cargar
lucide.createIcons();

// 1. Control de tamaño de fuente (+A / -A)
let currentScale = 1;
function changeFontSize(delta) {
  currentScale = Math.min(1.3, Math.max(0.85, currentScale + delta));
  document.documentElement.style.setProperty('--font-scale', currentScale);
}

// 2. Cambio entre las 3 pantallas diseñadas
function switchScreen(screenId, btnElement) {
  document.querySelectorAll('.screen-view').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  
  document.getElementById('screen-' + screenId).classList.add('active');
  btnElement.classList.add('active');

  const roleText = document.getElementById('profileRoleText');
  const searchBox = document.getElementById('globalSearchBox');

  if (screenId === 'senior') {
    roleText.textContent = 'Paciente (+60)';
    searchBox.style.display = 'flex';
  } else if (screenId === 'adult') {
    roleText.textContent = 'Paciente';
    searchBox.style.display = 'flex';
  } else {
    roleText.textContent = 'Administrador';
    searchBox.style.display = 'none';
  }
}

// 3. Lógica interactiva de la Guía 1/3 (Adultos Mayores)
let seniorStep = 1;
const seniorStepsData = [
  {
    instruction: '1. En la pantalla de Inicio: Presione el botón naranja "Realizar cita" para comenzar.',
    html: `
      <h2>¡Bienvenido!</h2>
      <p>Estamos aquí para ayudarle a reservar su consulta médica de forma rápida, clara y sencilla.</p>
      <div class="cta-pointer-wrapper">
        <button class="btn-orange senior-main-cta" onclick="nextSeniorStep()">
          <i data-lucide="calendar-plus"></i> Realizar cita
        </button>
        <div class="click-hint"><i data-lucide="mouse-pointer-click"></i> Click aquí</div>
      </div>
    `
  },
  {
    instruction: '2. Elija el médico o especialidad que necesita tocando uno de los botones grandes.',
    html: `
      <h2>¿Qué atención necesita hoy?</h2>
      <p>Toque una opción para continuar con su reserva:</p>
      <div class="senior-options-row">
        <button class="btn-orange" onclick="nextSeniorStep()"><i data-lucide="stethoscope"></i> Medicina General</button>
        <button class="btn-orange" onclick="nextSeniorStep()"><i data-lucide="heart"></i> Cardiología</button>
      </div>
    `
  },
  {
    instruction: '3. ¡Listo! Confirme el horario sugerido para finalizar su cita médica.',
    html: `
      <h2>¡Turno Disponible Mañana a las 09:30 AM!</h2>
      <p>Centro Médico San Borja • Consultorio 102 (Primer piso, sin escaleras).</p>
      <button class="btn-orange" onclick="alert('¡Cita confirmada con éxito! Le enviaremos un recordatorio.')">
        <i data-lucide="check-circle"></i> Confirmar mi cita
      </button>
    `
  }
];

function renderSeniorStep() {
  const data = seniorStepsData[seniorStep - 1];
  document.getElementById('stepCounter').textContent = `Paso ${seniorStep} / 3`;
  document.getElementById('seniorInstruction').textContent = data.instruction;
  document.getElementById('seniorInteractiveBox').innerHTML = data.html;
  document.getElementById('prevStepBtn').disabled = seniorStep === 1;
  document.getElementById('nextStepBtn').disabled = seniorStep === 3;
  lucide.createIcons();
}

function nextSeniorStep() {
  if (seniorStep < 3) {
    seniorStep++;
    renderSeniorStep();
  }
}

function prevSeniorStep() {
  if (seniorStep > 1) {
    seniorStep--;
    renderSeniorStep();
  }
}

// 4. Lógica de selección y filtro de centros (Adultos 18-60)
function selectCenter(cardEl) {
  document.querySelectorAll('.center-card').forEach(c => c.classList.remove('selected'));
  cardEl.classList.add('selected');
}

function filterCenters() {
  const selected = document.getElementById('specialtySelect').value;
  document.querySelectorAll('.center-card').forEach(card => {
    if (selected === 'Todas' || card.dataset.spec === selected) {
      card.style.display = 'block';
    } else {
      card.style.display = 'none';
    }
  });
}

// 5. Lógica de Tabla y Exportación (Administradores)
let appointmentsData = [
  { paciente: 'María Elena Quispe', hora: '08:30', especialidad: 'Cardiología', estado: 'Confirmada' },
  { paciente: 'Carlos Alberto Mendoza', hora: '09:15', especialidad: 'Cardiología', estado: 'Confirmada' },
  { paciente: 'Rosaura Vargas Llosa', hora: '10:00', especialidad: 'Cardiología', estado: 'Pendiente' },
  { paciente: 'Jorge Luis Chávez', hora: '11:30', especialidad: 'Cardiología', estado: 'Confirmada' },
  { paciente: 'Ana Lucía Paredes', hora: '12:15', especialidad: 'Cardiología', estado: 'Pendiente' }
];

let sortAsc = true;

function updateAdminTable() {
  const spec = document.getElementById('adminSpecSelect').value;
  const tbody = document.getElementById('adminTableBody');
  tbody.innerHTML = '';

  appointmentsData.forEach(item => {
    const badgeClass = item.estado === 'Confirmada' ? 'status-confirmed' : 'status-pending';
    tbody.innerHTML += `
      <tr>
        <td><strong>${item.paciente}</strong></td>
        <td>${item.hora} AM</td>
        <td>${spec}</td>
        <td><span class="status-chip ${badgeClass}">${item.estado}</span></td>
      </tr>
    `;
  });
  document.getElementById('appointmentCount').textContent = `${appointmentsData.length} citas`;
}

function sortTableByTime() {
  appointmentsData.sort((a, b) => {
    return sortAsc ? a.hora.localeCompare(b.hora) : b.hora.localeCompare(a.hora);
  });
  sortAsc = !sortAsc;
  updateAdminTable();
}

function exportCSV() {
  const spec = document.getElementById('adminSpecSelect').value;
  let csv = 'Paciente,Hora,Especialidad,Estado\n';
  appointmentsData.forEach(row => {
    csv += `"${row.paciente}","${row.hora}","${spec}","${row.estado}"\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `Citas_${spec}_Hoy.csv`;
  link.click();
}

// Cargar tabla inicial
updateAdminTable();