let employees = [];
let payrollData = [];
let attendanceData = [];
let leaveData = [];

// Load data
async function loadData() {
    const empRes = await fetch('employee_info.json');
    const payRes = await fetch('payroll_data.json');
    const attRes = await fetch('attendance.json');

    employees = (await empRes.json()).employeeInformation;
    payrollData = (await payRes.json()).payrollData;
    attendanceData = (await attRes.json()).attendanceAndLeave;
    leaveData = attendanceData;

    populateEmployeeDropdown();
    renderEmployeeSummary();
    renderPayroll();
    renderAttendance();
    renderLeave();
}

function populateEmployeeDropdown() {
    const select = document.getElementById('review-employee');
    employees.forEach(emp => {
        const opt = document.createElement('option');
        opt.value = emp.employeeId;
        opt.textContent = emp.name;
        select.appendChild(opt);
    });
}

// PDF generator
function generatePDF(cardId, filename) {
    const { jsPDF } = window.jspdf;
    const card = document.getElementById(cardId);
    html2canvas(card, { scale: 2 }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'pt', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(filename);
    });
}

// Event listeners for PDF generation
document.getElementById('employee-report').addEventListener('submit', e => {
    e.preventDefault();
    generatePDF('employee-summary-card', 'Employee_Summary.pdf');
});

document.getElementById('payroll-report').addEventListener('submit', e => {
    e.preventDefault();
    generatePDF('payroll-card', 'Payroll_Report.pdf');
});

document.getElementById('attendance-report').addEventListener('submit', e => {
    e.preventDefault();
    generatePDF('attendance-card', 'Attendance_Report.pdf');
});

document.getElementById('leave-report').addEventListener('submit', e => {
    e.preventDefault();
    generatePDF('leave-card', 'Leave_Report.pdf');
});

// Employee Review Form
document.getElementById('employee-review-form').addEventListener('submit', e => {
    e.preventDefault();
    const empId = document.getElementById('review-employee').value;
    const reviewText = document.getElementById('review-text').value.trim();
    if (!reviewText) { alert('Please write a review.'); return; }
    alert(`Review for employee ID ${empId} saved!\n\n"${reviewText}"`);
    document.getElementById('review-text').value = '';
});

// Charts
let empChart, payrollChart, attendanceChart, leaveChart;

function renderEmployeeSummary() {
    const deptSummary = {};
    employees.forEach(emp => {
        if (!deptSummary[emp.department]) deptSummary[emp.department] = [];
        deptSummary[emp.department].push(emp.salary);
    });

    const table = document.getElementById('employee-summary-table');
    table.innerHTML = `<tr><th>Department</th><th>Employee Count</th><th>Average Salary</th><th>Total Salary</th></tr>`;
    Object.keys(deptSummary).forEach(dept => {
        const salaries = deptSummary[dept];
        const row = document.createElement('tr');
        row.innerHTML = `<td>${dept}</td><td>${salaries.length}</td><td>${(salaries.reduce((a,b)=>a+b,0)/salaries.length).toFixed(2)}</td><td>${salaries.reduce((a,b)=>a+b,0)}</td>`;
        table.appendChild(row);
    });

    const ctx = document.getElementById('chart-employee-summary').getContext('2d');
    if(empChart) empChart.destroy();
    empChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(deptSummary),
            datasets: [{
                label: 'Employee Count',
                data: Object.values(deptSummary).map(arr => arr.length),
                backgroundColor: 'purple'
            }]
        }
    });
}

function renderPayroll() {
    const tbody = document.getElementById('payroll-summary-table');
    tbody.innerHTML = `<tr><th>Employee</th><th>Base Salary</th><th>Hours Worked</th><th>Deductions</th><th>Final Salary</th></tr>`;
    payrollData.forEach(p => {
        const emp = employees.find(e => e.employeeId === p.employeeId);
        if (!emp) return;
        const row = document.createElement('tr');
        row.innerHTML = `<td>${emp.name}</td><td>${emp.salary}</td><td>${p.hoursWorked}</td><td>${p.leaveDeductions}</td><td>${p.finalSalary}</td>`;
        tbody.appendChild(row);
    });
    const ctx = document.getElementById('chart-payroll').getContext('2d');
    if(payrollChart) payrollChart.destroy();
    payrollChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: payrollData.map(p => employees.find(e=>e.employeeId===p.employeeId)?.name),
            datasets: [{
                label: 'Final Salary',
                data: payrollData.map(p=>p.finalSalary),
                backgroundColor: payrollData.map(()=>`hsl(${Math.random()*360},70%,50%)`)
            }]
        }
    });
}

function renderAttendance() {
    const ctx = document.getElementById('chart-attendance').getContext('2d');
    if(attendanceChart) attendanceChart.destroy();
    attendanceChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: attendanceData.map(e=>e.name),
            datasets: [{
                label: 'Days Present',
                data: attendanceData.map(e=>e.attendance.filter(a=>a.status==='Present').length),
                backgroundColor: 'green'
            },{
                label: 'Days Absent',
                data: attendanceData.map(e=>e.attendance.filter(a=>a.status==='Absent').length),
                backgroundColor: 'red'
            }]
        }
    });
}

function renderLeave() {
    const ctx = document.getElementById('chart-leave').getContext('2d');
    if(leaveChart) leaveChart.destroy();
    leaveChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: leaveData.map(e=>e.name),
            datasets: [{
                label: 'Approved Leave',
                data: leaveData.map(e=>e.leaveRequests.filter(l=>l.status==='Approved').length),
                backgroundColor: 'blue'
            },{
                label: 'Pending Leave',
                data: leaveData.map(e=>e.leaveRequests.filter(l=>l.status==='Pending').length),
                backgroundColor: 'orange'
            }]
        }
    });
}

// Sidebar toggle
document.getElementById('sidebar-toggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('collapsed');
});


window.addEventListener('DOMContentLoaded', loadData);
