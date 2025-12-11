let employees = [];
let attendanceData = [];

async function loadAttendanceData() {
    const empRes = await fetch('employee_info.json');
    const attRes = await fetch('attendance.json');

    employees = (await empRes.json()).employeeInformation;
    attendanceData = (await attRes.json()).attendanceAndLeave;

    populateEmployeeDropdown();
    renderRecentAttendance();
    setupEmployeeSelection();
    renderAttendanceChart();
}

function populateEmployeeDropdown() {
    const select = document.getElementById('att-emp');
    const empSelect = document.getElementById('employee-select');
    select.innerHTML = '';
    empSelect.innerHTML = '<option value="">-- Select an Employee --</option>';

    employees.forEach(emp => {
        const opt = document.createElement('option');
        opt.value = emp.employeeId;
        opt.textContent = emp.name;
        select.appendChild(opt);

        const opt2 = document.createElement('option');
        opt2.value = emp.employeeId;
        opt2.textContent = emp.name;
        empSelect.appendChild(opt2);
    });
}

function renderRecentAttendance() {
    const table = document.getElementById('recent-attendance');
    table.innerHTML = `
        <tr><th>Employee</th><th>Date</th><th>Status</th></tr>
    `;
    attendanceData.forEach(emp => {
        emp.attendance.forEach(record => {
            const row = document.createElement('tr');
            row.innerHTML = `<td>${emp.name}</td><td>${record.date}</td><td>${record.status}</td>`;
            table.appendChild(row);
        });
    });
}

function setupEmployeeSelection() {
    const select = document.getElementById('employee-select');
    select.addEventListener('change', e => {
        const empId = parseInt(e.target.value);
        const emp = attendanceData.find(emp => emp.employeeId === empId);
        const attTable = document.querySelector('#attendance-table tbody');
        const leaveTable = document.querySelector('#leave-table tbody');
        attTable.innerHTML = '';
        leaveTable.innerHTML = '';
        if (!emp) return;

        emp.attendance.forEach(rec => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${rec.date}</td><td>${rec.status}</td>`;
            attTable.appendChild(tr);
        });

        emp.leaveRequests.forEach(req => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${req.date}</td><td>${req.reason}</td><td>${req.status}</td>`;
            leaveTable.appendChild(tr);
        });
    });
}

function renderAttendanceChart() {
    const ctx = document.getElementById('attendanceChart').getContext('2d');
    const labels = attendanceData.map(e => e.name);
    const present = attendanceData.map(e => e.attendance.filter(a => a.status === 'Present').length);
    const absent = attendanceData.map(e => e.attendance.filter(a => a.status === 'Absent').length);

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [
                { label: 'Present', data: present, backgroundColor: 'green' },
                { label: 'Absent', data: absent, backgroundColor: 'red' }
            ]
        }
    });
}

// Sidebar toggle
const toggle = document.getElementById('sidebar-toggle');
const sidebar = document.getElementById('sidebar');
const main = document.getElementById('main-content');

toggle.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
    main.classList.toggle('collapsed');
});

window.addEventListener('DOMContentLoaded', loadAttendanceData);
