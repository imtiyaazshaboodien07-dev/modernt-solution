document.addEventListener('DOMContentLoaded', () => {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebar-toggle');
    toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
    });

    if (window.location.pathname.endsWith('leave.html')) {
        let employees = [];
        let leaveData = [];

        async function initLeave() {
            try {
                const [empRes, leaveRes] = await Promise.all([
                    fetch('employee_info.json'),
                    fetch('attendance.json')
                ]);
                const empJson = await empRes.json();
                const leaveJson = await leaveRes.json();

                employees = empJson.employeeInformation;
                leaveData = leaveJson.attendanceAndLeave;
                leaveData.forEach(emp => { if(!emp.leaveRequests) emp.leaveRequests = []; });

                populateEmployeeDropdown();
                renderLeaveTables();
                setupLeaveForms();
                renderLeaveChart();
            } catch (err) { console.error(err); }
        }

        function populateEmployeeDropdown() {
            const empSelects = document.querySelectorAll('#emp-select, #req-select');
            empSelects.forEach(select => {
                select.innerHTML = '';
                employees.forEach(emp => {
                    const opt = document.createElement('option');
                    opt.value = emp.employeeId;
                    opt.textContent = emp.name;
                    select.appendChild(opt);
                });
            });
        }

        function renderLeaveTables() {
            const pendingBody = document.querySelector('#pending-table tbody');
            const historyBody = document.querySelector('#history-table tbody');
            pendingBody.innerHTML = '';
            historyBody.innerHTML = '';

            leaveData.forEach(emp => {
                emp.leaveRequests.forEach(req => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${emp.name}</td>
                        <td>${req.reason}</td>
                        <td>${req.date}</td>
                        <td>${req.reason}</td>
                        <td>${req.status}</td>
                    `;
                    if(req.status === 'Pending') pendingBody.appendChild(row);
                    else historyBody.appendChild(row);
                });
            });
        }

        function setupLeaveForms() {
            const leaveForm = document.getElementById('leave-request-form');
            leaveForm.addEventListener('submit', e => {
                e.preventDefault();
                const empId = parseInt(document.getElementById('emp-select').value);
                const leaveType = leaveForm.querySelector('select').value;
                const startDate = leaveForm.querySelector('input[type="date"]').value;
                const reason = leaveForm.querySelector('textarea').value || leaveType;
                const emp = leaveData.find(emp => emp.employeeId === empId);
                if(emp) emp.leaveRequests.push({ date: startDate, reason, status: 'Pending' });
                renderLeaveTables();
                renderLeaveChart();
                leaveForm.reset();
                alert('Leave request submitted!');
            });

            const decisionForm = document.getElementById('leave-decision-form');
            decisionForm.addEventListener('submit', e => {
                e.preventDefault();
                const empId = parseInt(document.getElementById('req-select').value);
                const action = decisionForm.querySelector('select').value;
                const comments = decisionForm.querySelector('textarea').value;
                const emp = leaveData.find(emp => emp.employeeId === empId);
                if(emp) {
                    const pendingReq = emp.leaveRequests.find(req => req.status === 'Pending');
                    if(pendingReq) {
                        pendingReq.status = action === 'Approve' ? 'Approved' : 'Rejected';
                        if(comments) pendingReq.reason += ` (Comment: ${comments})`;
                    }
                }
                renderLeaveTables();
                renderLeaveChart();
                decisionForm.reset();
                alert('Decision recorded!');
            });
        }

        function renderLeaveChart() {
            const ctx = document.createElement('canvas');
            const container = document.getElementById('leave-chart');
            container.innerHTML = '';
            container.appendChild(ctx);

            const leaveCounts = {};
            leaveData.forEach(emp => {
                emp.leaveRequests.forEach(req => {
                    if(!leaveCounts[req.status]) leaveCounts[req.status] = 0;
                    leaveCounts[req.status]++;
                });
            });

            new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: Object.keys(leaveCounts),
                    datasets: [{
                        label: 'Number of Requests',
                        data: Object.values(leaveCounts),
                        backgroundColor: ['#7522c3','#1b52ce','#35095e'],
                        borderColor: '#fff',
                        borderWidth: 1
                    }]
                },
                options: {
                    maintainAspectRatio: false,
                    responsive: true,
                    scales: {
                        y: { beginAtZero: true }
                    }
                }
            });
        }

        initLeave();
    }
});
