// Mock Data for Activities
const activities = [
  { id: 1, title: 'Reunión de Equipo', day: 'Lunes', startHour: 10, startMin: 0, durationMin: 60 },
  { id: 2, title: 'Revisión de Diseño', day: 'Lunes', startHour: 14, startMin: 30, durationMin: 90 },
  { id: 3, title: 'Entrevista', day: 'Martes', startHour: 11, startMin: 0, durationMin: 60 },
  { id: 4, title: 'Almuerzo de trabajo', day: 'Miercoles', startHour: 13, startMin: 0, durationMin: 120 },
  { id: 5, title: 'Sesión de Focus', day: 'Jueves', startHour: 15, startMin: 0, durationMin: 60 },
  { id: 6, title: 'Planificación Semanal', day: 'Viernes', startHour: 9, startMin: 30, durationMin: 60 }
];

const CALENDAR_START_HOUR = 9; // 09:00
const PIXELS_PER_HOUR = 60;
const BOOKING_DURATION_MIN = 60; // Default booking duration

const dayMap = {
  0: 'Domingo',
  1: 'Lunes',
  2: 'Martes',
  3: 'Miercoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sabado'
};

document.addEventListener('DOMContentLoaded', () => {
  renderActivities();

  // Handle Manual Booking
  const bookingForm = document.getElementById('booking-form');
  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const day = document.getElementById('b-date').value;
    const timeVal = document.getElementById('b-time').value; // format HH:MM
    
    if (!timeVal) return;

    const [hourStr, minStr] = timeVal.split(':');
    const hour = parseInt(hourStr, 10);
    const min = parseInt(minStr, 10);

    processBooking(day, hour, min);
  });

  // Handle Quick Booking
  const quickBtns = document.querySelectorAll('.quick-btn');
  quickBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const addMin = parseInt(btn.getAttribute('data-time'), 10);
      
      const now = new Date();
      now.setMinutes(now.getMinutes() + addMin);
      
      const dayIndex = now.getDay();
      
      const dayName = dayMap[dayIndex];
      const hour = now.getHours();
      const min = now.getMinutes();
      
      processBooking(dayName, hour, min);
    });
  });
});

function renderActivities() {
  // Clear all containers first just in case
  document.querySelectorAll('.events-container').forEach(el => el.innerHTML = '');

  activities.forEach(act => {
    const containerId = `events-${act.day.toLowerCase()}`;
    const container = document.getElementById(containerId);
    
    if (container) {
      const topOffset = ((act.startHour - CALENDAR_START_HOUR) * PIXELS_PER_HOUR) + (act.startMin / 60 * PIXELS_PER_HOUR);
      const height = (act.durationMin / 60) * PIXELS_PER_HOUR;
      
      const block = document.createElement('div');
      block.className = 'activity-block';
      block.style.top = `${topOffset}px`;
      block.style.height = `${height}px`;
      
      // Format time text
      const endTotalMin = (act.startHour * 60) + act.startMin + act.durationMin;
      const endH = Math.floor(endTotalMin / 60).toString().padStart(2, '0');
      const endM = (endTotalMin % 60).toString().padStart(2, '0');
      const startH = act.startHour.toString().padStart(2, '0');
      const startM = act.startMin.toString().padStart(2, '0');
      
      block.innerHTML = `
        <div class="title">${act.title}</div>
        <div class="time">${startH}:${startM} - ${endH}:${endM}</div>
      `;
      
      container.appendChild(block);
    }
  });
}

function processBooking(day, startH, startM) {
  // Check boundaries
  if (startH < CALENDAR_START_HOUR || (startH === 18 && startM > 0) || startH > 18) {
    showError("Fuera de horario", "Solo agendamos entre las 09:00 y las 18:00 hrs.");
    return;
  }

  // Calculate new booking start/end times in absolute minutes for easy comparison
  const newStartMin = (startH * 60) + startM;
  const newEndMin = newStartMin + BOOKING_DURATION_MIN;

  // Filter activities for the chosen day
  const dayActivities = activities.filter(a => a.day === day);
  
  let conflictActivity = null;

  for (let act of dayActivities) {
    const actStartMin = (act.startHour * 60) + act.startMin;
    const actEndMin = actStartMin + act.durationMin;
    
    // Conflict logic: 
    // They overlap if max(new_start, act_start) < min(new_end, act_end)
    const maxStart = Math.max(newStartMin, actStartMin);
    const minEnd = Math.min(newEndMin, actEndMin);
    
    if (maxStart < minEnd) {
      conflictActivity = act;
      break;
    }
  }

  if (conflictActivity) {
    showError(conflictActivity.title, "No puedes reservar ahora, en este momento está: " + conflictActivity.title);
  } else {
    showReasonModal();
  }
}

function showReasonModal() {
  const modal = document.getElementById('reason-modal');
  modal.classList.remove('hidden');
}

function selectReason(reason) {
  closeModal('reason-modal');
  showSuccess(reason);
}

function showSuccess(reason = '') {
  const modal = document.getElementById('success-modal');
  modal.classList.remove('hidden');
}

function showError(activityContext, customMsg = null) {
  const modal = document.getElementById('error-modal');
  const msgEl = document.getElementById('error-message');
  
  if (customMsg) {
    msgEl.innerText = customMsg;
  } else {
    msgEl.innerText = `No puedes reservar ahora, en este momento hay: ${activityContext}`;
  }
  
  modal.classList.remove('hidden');
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  modal.classList.add('hidden');
}
