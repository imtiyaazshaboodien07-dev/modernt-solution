// ===== LOAD JSON FILES =====
let employeeInfo = [];
let payrollData = [];

async function loadData() {
    try {
        const empResponse = await fetch("employee_info.json");
        const payrollResponse = await fetch("payroll_data.json");

        const empJSON = await empResponse.json();
        const payrollJSON = await payrollResponse.json();

        employeeInfo = empJSON.employeeInformation;
        payrollData = payrollJSON.payrollData;

        initializePayrollPage();
    } catch (error) {
        console.error("Error loading JSON files:", error);
    }
}

loadData();

// ===== RUN EVERYTHING AFTER DATA LOAD =====
function initializePayrollPage() {

    // ===== Populate Payroll Table =====
    const payrollTableBody = document.getElementById('payrollTableBody');
    payrollTableBody.innerHTML = "";

    payrollData.forEach(p => {
        const emp = employeeInfo.find(e => e.employeeId === p.employeeId);

        payrollTableBody.innerHTML += `
            <tr>
                <td>${p.employeeId}</td>
                <td>${emp ? emp.name : "Unknown"}</td>
                <td>${p.hoursWorked}</td>
                <td>${p.leaveDeductions}</td>
                <td>${p.finalSalary.toLocaleString()}</td>
            </tr>
        `;
    });

    // ===== Populate Dropdowns =====
    const calcEmpSelect = document.getElementById('calc-emp');
    const payslipEmpSelect = document.getElementById('payslip-emp');

    [calcEmpSelect, payslipEmpSelect].forEach(select => {
        select.innerHTML = '<option value="">--Select Employee--</option>';

        employeeInfo.forEach(e => {
            select.innerHTML += `<option value="${e.employeeId}">${e.name}</option>`;
        });
    });

    // ===== Payroll Calculator =====
    document.getElementById('payroll-form').addEventListener('submit', e => {
        e.preventDefault();

        const empId = parseInt(calcEmpSelect.value);
        const hoursWorked = parseFloat(document.getElementById('hoursWorked').value);
        const overtimeHours = parseFloat(document.getElementById('overtimeHours').value);

        const overtimePay = document.getElementById('overtimePay').checked;
        const bonusPay = document.getElementById('bonusPay').checked;
        const allowanceTransport = document.getElementById('allowanceTransport').checked;
        const allowanceMeal = document.getElementById('allowanceMeal').checked;

        const employeePayroll = payrollData.find(p => p.employeeId === empId);
        if (!employeePayroll) return alert("Select a valid employee.");

        let finalSalary = employeePayroll.finalSalary;

        if (overtimePay) finalSalary += overtimeHours * 100;
        if (bonusPay) finalSalary += 500;
        if (allowanceTransport) finalSalary += 300;
        if (allowanceMeal) finalSalary += 200;

        document.getElementById('finalSalary').innerText = finalSalary.toLocaleString();
    });

    // ===== Payslip Generator =====
    document.getElementById('payslipForm').addEventListener('submit', e => {
        e.preventDefault();

        const empId = parseInt(payslipEmpSelect.value);
        const month = document.getElementById('payslipMonth').value;

        const employee = employeeInfo.find(e => e.employeeId === empId);
        const payroll = payrollData.find(p => p.employeeId === empId);

        if (!employee || !payroll) return alert("Select a valid employee.");

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        doc.setFontSize(18);
        doc.text("Digital Payslip", 105, 20, { align: "center" });

        doc.setFontSize(12);
        doc.text(`Employee Name: ${employee.name}`, 20, 40);
        doc.text(`Employee ID: ${employee.employeeId}`, 20, 50);
        doc.text(`Department: ${employee.department}`, 20, 60);
        doc.text(`Position: ${employee.position}`, 20, 70);

        doc.text(`Hours Worked: ${payroll.hoursWorked}`, 20, 90);
        doc.text(`Leave Deductions: ${payroll.leaveDeductions}`, 20, 100);
        doc.text(`Final Salary: R${payroll.finalSalary.toLocaleString()}`, 20, 110);

        doc.text(`Month: ${month}`, 20, 130);

        doc.save(`${employee.name}_Payslip.pdf`);
    });

    // ===== Payroll Chart =====
    const ctx = document.getElementById('payrollChart').getContext("2d");

    new Chart(ctx, {
        type: "bar",
        data: {
            labels: employeeInfo.map(e => e.name),
            datasets: [{
                label: "Final Salary",
                data: payrollData.map(p => p.finalSalary),
                backgroundColor: "rgba(117, 34, 195, 0.8)"
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { y: { beginAtZero: false } }
        }
    });

    // ===== Sidebar Collapse =====
    const sidebarToggle = document.getElementById("sidebar-toggle");
    const sidebar = document.querySelector(".sidebar");
    const mainContent = document.querySelector(".main-content");

    sidebarToggle.addEventListener("click", () => {
        sidebar.classList.toggle("collapsed");
        mainContent.classList.toggle("expanded");
    });
}
