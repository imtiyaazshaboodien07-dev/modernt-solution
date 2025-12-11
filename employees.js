const employeeSection = document.getElementById('employee-section');
const sidebar = document.getElementById('sidebar');
const main = document.getElementById('main');
const toggleBtn = document.getElementById('sidebarToggle');

let employees = [];

// Sidebar toggle
toggleBtn.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
    main.classList.toggle('expanded');
});

// Fetch employee data from JSON file
async function loadEmployees() {
    try {
        const response = await fetch('employee_info.json');
        const data = await response.json();
        employees = data.employeeInformation;
        renderCards();
    } catch (error) {
        console.error('Error loading employee data:', error);
        employeeSection.innerHTML = '<p>Failed to load employee data.</p>';
    }
}

// Render employee cards
function renderCards() {
    employeeSection.innerHTML = '';

    employees.forEach(emp => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.innerHTML = `
            <h3>${emp.name}</h3>
            <p><strong>Position:</strong> ${emp.position}</p>
            <p><strong>Department:</strong> ${emp.department}</p>
            <p><strong>Salary:</strong> R${emp.salary}</p>
            <p><strong>Contact:</strong> ${emp.contact}</p>
            <p><strong>History:</strong> ${emp.employmentHistory}</p>
        `;
        employeeSection.appendChild(card);
    });

    // Add New Employee Card
    const addCard = document.createElement('div');
    addCard.classList.add('card');
    addCard.innerHTML = `
        <h3>Add New Employee</h3>
        <form id="add-employee-form">
            <label>Name</label><input type="text" id="name" required>
            <label>Position</label><input type="text" id="position" required>
            <label>Department</label><input type="text" id="department" required>
            <label>Salary</label><input type="number" id="salary" required>
            <label>Contact</label><input type="email" id="contact" required>
            <input type="submit" value="Add Employee">
        </form>
        <canvas id="employeeChart"></canvas>
    `;
    employeeSection.appendChild(addCard);

    document.getElementById('add-employee-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const newEmp = {
            employeeId: employees.length + 1,
            name: document.getElementById('name').value,
            position: document.getElementById('position').value,
            department: document.getElementById('department').value,
            salary: parseFloat(document.getElementById('salary').value),
            contact: document.getElementById('contact').value,
            employmentHistory: "Newly Added"
        };
        employees.push(newEmp);
        renderCards();
        updateChart();
    });

    updateChart();
}

// Employee Stats Chart
let employeeChart;
function updateChart() {
    const ctx = document.getElementById('employeeChart').getContext('2d');
    const deptCount = {};
    employees.forEach(emp => {
        deptCount[emp.department] = (deptCount[emp.department] || 0) + 1;
    });

    if (employeeChart) employeeChart.destroy();

    employeeChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(deptCount),
            datasets: [{
                label: 'Employees per Department',
                data: Object.values(deptCount),
                backgroundColor: 'rgba(117,34,195,0.7)',
                borderColor: 'rgba(117,34,195,1)',
                borderWidth: 1
            }]
        },
        options: {
            scales: { y: { beginAtZero: true } },
            plugins: { legend: { display: false } }
        }
    });
}

// Load employees from JSON and render
loadEmployees();
