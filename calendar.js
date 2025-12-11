const calendarEl = document.getElementById('calendar');
const monthYearEl = document.getElementById('month-year');
const prevBtn = document.getElementById('prev-month');
const nextBtn = document.getElementById('next-month');
const addEventBtn = document.getElementById('add-event-btn');
const modal = document.getElementById('event-modal');
const modalClose = document.getElementById('close-modal');
const saveEventBtn = document.getElementById('save-event');
const exportPdfBtn = document.getElementById('export-pdf');

let currentDate = new Date();
let events = {}; // key: "YYYY-MM-DD", value: array of events

// Render calendar
function renderCalendar(date) {
    calendarEl.innerHTML = '';
    const month = date.getMonth();
    const year = date.getFullYear();
    monthYearEl.textContent = `${date.toLocaleString('default', { month: 'long' })} ${year}`;

    const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    days.forEach(d => {
        const div = document.createElement('div');
        div.textContent = d;
        div.classList.add('header');
        calendarEl.appendChild(div);
    });

    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        const div = document.createElement('div');
        calendarEl.appendChild(div);
    }

    for (let i = 1; i <= lastDate; i++) {
        const div = document.createElement('div');
        div.textContent = i;

        const fullDate = `${year}-${String(month+1).padStart(2,'0')}-${String(i).padStart(2,'0')}`;

        if(events[fullDate]){
            events[fullDate].forEach(ev => {
                const evEl = document.createElement('div');
                evEl.classList.add('event');
                evEl.textContent = ev;
                div.appendChild(evEl);
            });
        }

        const today = new Date();
        if(i === today.getDate() && month === today.getMonth() && year === today.getFullYear()){
            div.classList.add('today');
        }

        div.addEventListener('click', () => {
            showEventModal(fullDate);
        });

        calendarEl.appendChild(div);
    }
}

// Show modal to add event
function showEventModal(date){
    modal.style.display = 'flex';
    document.getElementById('event-date').value = date;
    document.getElementById('event-title').value = '';
}

// Close modal
modalClose.addEventListener('click', ()=> modal.style.display='none');

// Save event
saveEventBtn.addEventListener('click', () => {
    const date = document.getElementById('event-date').value;
    const title = document.getElementById('event-title').value.trim();
    if(!title){ alert('Enter an event title'); return; }

    if(!events[date]) events[date] = [];
    events[date].push(title);
    modal.style.display='none';
    renderCalendar(currentDate);
});

// Export calendar as PDF
exportPdfBtn.addEventListener('click', () => {
    const { jsPDF } = window.jspdf;
    html2canvas(calendarEl, { scale: 2 }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'pt', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`Calendar_${currentDate.getMonth()+1}_${currentDate.getFullYear()}.pdf`);
    });
});

// Sidebar toggle
document.getElementById('sidebar-toggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('collapsed');
});

// Month navigation
prevBtn.addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar(currentDate);
});
nextBtn.addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar(currentDate);
});

// Initial render
renderCalendar(currentDate);
