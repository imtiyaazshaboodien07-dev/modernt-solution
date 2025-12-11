const sidebar = document.getElementById("sidebar");
const main = document.getElementById("main");
const toggleBtn = document.getElementById("sidebarToggle");

// Sidebar toggle
toggleBtn.addEventListener("click", () => {
    sidebar.classList.toggle("collapsed");
    main.classList.toggle("expanded");
});

// Fetch JSON data
async function fetchData() {
    try {
        const [employeeRes, payrollRes, attendanceRes] = await Promise.all([
            fetch('employee_info.json'),
            fetch('payroll_data.json'),
            fetch('attendance.json')
        ]);

        const employeesData = await employeeRes.json();
        const payrollData = await payrollRes.json();
        const attendanceData = await attendanceRes.json();

        const employees = employeesData.employeeInformation;
        const payroll = payrollData.payrollData;
        const attendance = attendanceData.attendanceAndLeave;

        updateDashboard(employees, payroll, attendance);
    } catch (error) {
        console.error("Error loading data:", error);
    }
}

function updateDashboard(employees, payroll, attendance) {
    // Fill dashboard stats
    document.getElementById("total-employees").textContent = employees.length;

    // Active today (Present today)
    const activeToday = attendance.filter(emp => 
        emp.attendance.some(a => a.status === "Present")
    ).length;
    document.getElementById("active-today").textContent = activeToday;

    // Pending leave requests
    const pendingRequests = attendance.reduce((count, emp) => {
        return count + emp.leaveRequests.filter(r => r.status === "Pending").length;
    }, 0);
    document.getElementById("pending-requests").textContent = pendingRequests;

    // Recent activity (last 3 leave requests)
    const recentActivity = document.getElementById("recent-activity");
    recentActivity.innerHTML = '';
    attendance
        .flatMap(emp => emp.leaveRequests.map(r => ({
            name: emp.name,
            reason: r.reason,
            status: r.status,
            date: r.date
        })))
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 3)
        .forEach(req => {
            recentActivity.innerHTML += `<li>${req.name} submitted ${req.reason} request (${req.status}) on ${req.date}</li>`;
        });

    // Payroll Chart
    const payrollCtx = document.getElementById("payrollChart").getContext("2d");
    new Chart(payrollCtx, {
        type: 'line',
        data: {
            labels: employees.map(e => e.name),
            datasets: [{
                label: 'Payroll ($)',
                data: employees.map(e => {
                    const pay = payroll.find(p => p.employeeId === e.employeeId);
                    return pay ? pay.finalSalary : 0;
                }),
                backgroundColor: 'rgba(54, 162, 235, 0.2)',
                borderColor: 'rgba(54, 162, 235, 1)',
                fill: true
            }]
        }
    });

    // Attendance Chart
    const attendanceCtx = document.getElementById("attendanceChart").getContext("2d");
    new Chart(attendanceCtx, {
        type: 'bar',
        data: {
            labels: employees.map(e => e.name),
            datasets: [{
                label: 'Attendance (days)',
                data: employees.map(e => {
                    const att = attendance.find(a => a.employeeId === e.employeeId);
                    return att ? att.attendance.filter(d => d.status === "Present").length : 0;
                }),
                backgroundColor: 'rgba(255, 99, 132, 0.6)',
                borderColor: 'rgba(255,99,132,1)',
                borderWidth: 1
            }]
        },
        options: {
            scales: { y: { beginAtZero: true, max: 5 } }
        }
    });

    // Department Payroll Distribution
    const deptPayroll = {};
    employees.forEach(e => {
        const pay = payroll.find(p => p.employeeId === e.employeeId);
        if (pay) {
            deptPayroll[e.department] = (deptPayroll[e.department] || 0) + pay.finalSalary;
        }
    });

    const deptCtx = document.getElementById("departmentChart").getContext("2d");
    new Chart(deptCtx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(deptPayroll),
            datasets: [{
                data: Object.values(deptPayroll),
                backgroundColor: [
                    'rgba(255, 99, 132, 0.6)',
                    'rgba(54, 162, 235, 0.6)',
                    'rgba(255, 206, 86, 0.6)',
                    'rgba(75, 192, 192, 0.6)',
                    'rgba(153, 102, 255,0.6)',
                    'rgba(255, 159, 64, 0.6)'
                ]
            }]
        }
    });
}

// Initialize dashboard
fetchData();
