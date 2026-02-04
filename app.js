// Function to control the role access 
const API_URL = "http://localhost:3000";

// Event to initialize and charge.
document.addEventListener("DOMContentLoaded", () => {
    checkAuth();

    // Escuchar el formulario de Login
    const loginForm = document.getElementById("login-form");
    if (loginForm) {
        loginForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const email = document.getElementById("login-email").value;
            const pass = document.getElementById("login-password").value;
            handleLogin(email, pass);
        });
    }

    // Escuchar el formulario de Registro
    const registerForm = document.getElementById("register-form");
    if (registerForm) {
        registerForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const name = document.getElementById("register-name").value;
            const email = document.getElementById("register-email").value;
            const pass = document.getElementById("register-password").value;
            handleRegister(name, email, pass);
        });
    }
});

// Async Funtion to handle the login, this change the view depending the roles.
async function handleLogin(email, password) {
    try {
        const response = await fetch(`${API_URL}/users?email=${email}&password=${password}`);
        const users = await response.json();

        if (users.length > 0) {
            localStorage.setItem("currentUser", JSON.stringify(users[0]));
            const user = users[0];
            if (user.role === "admin") {
                showView("admin-dashboard");
                loadAdminMetrics();
            } else {
                showView("user-dashboard");
                loadUserTasks();
            }
        } else {
            alert("Credenciales incorrectas");
        }
    } catch (error) {
        alert("Error de conexión con el servidor.");
    }
}

// Async function to handle the registration. Every new register has the default role as "user"
async function handleRegister(name, email, password) {
    const newUser = { name, email, password, role: "user" };
    try {
        await fetch(`${API_URL}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newUser)
        });
        alert("Registro exitoso");
        showView("login-section");
    } catch (error) {
        console.error(error);
    }
};

// Function to logout and exit from the app
function logout() {
    localStorage.removeItem("currentUser");
    location.reload();
};

// Function to checkout the current user.
function checkAuth() {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    if (!user) {
        showView("login-section");
    } else {
        user.role === "admin" ? showView("admin-dashboard") : showView("user-dashboard");
        if (user.role === "admin") loadAdminMetrics();
        else loadUserTasks();
    }
};

// Function to control the views depending the role of the user.
function showView(viewId) {
    const views = ["login-section", "register-section", "user-dashboard", "admin-dashboard"];
    
    views.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            if (id === viewId) {
                el.style.setProperty('display', 'block', 'important');
            } else {
                el.style.setProperty('display', 'none', 'important');
            }
        }
    });

    const authContainer = document.getElementById("auth-container");
    if (viewId === "user-dashboard" || viewId === "admin-dashboard") {
        authContainer.style.display = "none";
        document.body.classList.add("logged-in");
    } else {
        authContainer.style.display = "flex";
        document.body.classList.remove("logged-in");
    }
};

function showUserTasksView() {
    document.getElementById("user-profile-view").style.display = "none";
    
    document.getElementById("user-tasks-view").style.display = "block";
    
    loadUserTasks();
}

// Function to view the personal information
async function loadUserProfile() {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    
    if (!user) return;

    document.getElementById("prof-name").textContent = user.name;
    document.getElementById("prof-id").textContent = user.id; 
    document.getElementById("prof-email").textContent = user.email;
    document.getElementById("prof-role").textContent = user.role.toUpperCase();

    try {
        const res = await fetch(`${API_URL}/tasks?userId=${user.id}`);
        const tasks = await res.json();

        const completed = tasks.filter(t => t.status === "completed").length;
        const pending = tasks.filter(t => t.status === "pending").length;

        document.getElementById("profile-stats").innerHTML = `
            <div class="stat-card">
                <span class="stat-value">${completed}</span>
                <span class="stat-label">Completadas</span>
            </div>
            <div class="stat-card">
                <span class="stat-value">${pending}</span>
                <span class="stat-label">Pendientes</span>
            </div>
        `;
    } catch (error) {
        console.error("Error cargando estadísticas del perfil:", error);
    }

    document.getElementById("user-tasks-view").style.display = "none";
    document.getElementById("user-profile-view").style.display = "block";
}

// Async Function to load task for every user, controling the view for not allow the others tasks view
async function loadUserTasks() {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    const container = document.getElementById("user-tasks-list");
    try {
        const response = await fetch(`${API_URL}/tasks?userId=${user.id}`);
        const tasks = await response.json();

        container.innerHTML = tasks.map(t => `
            <div class="task-card">
                <h3>${t.title}</h3>
                <select class="task-status" onchange="updateTaskStatus('${t.id}', this.value)"> 
                    <option value="pending" ${t.status === 'pending' ? 'selected' : ''}>Pending</option>
                    <option value="in progress" ${t.status === 'in progress' ? 'selected' : ''}>In Progress</option>
                    <option value="completed" ${t.status === 'completed' ? 'selected' : ''}>Completed</option>
                </select>
                <button onclick="deleteTask('${t.id}')">Eliminar</button>
            </div>
        `).join("");
    } catch (e) { console.error(e); }
};

// Asyn Function to create the new task 
async function createTask() {
    const titleInput = document.getElementById("task-title");
    const user = JSON.parse(localStorage.getItem("currentUser"));
    if (!titleInput.value) return;

    await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: titleInput.value, userId: user.id, status: "pending" })
    });
    titleInput.value = "";
    loadUserTasks();
};

// Async Function to load the metrics from the API.
async function loadAdminMetrics() {
    try {
        const [tasksRes, usersRes] = await Promise.all([
            fetch(`${API_URL}/tasks`),
            fetch(`${API_URL}/users`)
        ]);
        
        const tasks = await tasksRes.json();
        const users = await usersRes.json();

        document.getElementById("metric-total").textContent = tasks.length;
        document.getElementById("metric-pending").textContent = tasks.filter(t => t.status === "pending").length;
        document.getElementById("metric-completed").textContent = tasks.filter(t => t.status === "completed").length;
        
        document.getElementById("metric-users").textContent = users.length;

        renderAdminUsers(users); 
        renderAdminTasks(tasks); 
    } catch (error) {
        console.error("Error en supervisión de actividad:", error);
    }
}

// Function to list the users
function renderAdminUsers(users) {
    const container = document.getElementById("admin-users-list");
    container.innerHTML = users.map(u => `
        <div class="user-item">
            <span><strong>${u.name}</strong> (${u.email})</span>
            <span class="badge">${u.role}</span>
        </div>
    `).join("");
}

//Function to render the admin tasks in order to can edit any task.
function renderAdminTasks(tasks) {
    const container = document.getElementById("admin-tasks-list");
    container.innerHTML = `
        <table class="admin-table">
            <thead><tr><th>ID</th><th>Título</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
                ${tasks.map(t => `
                    <tr>
                        <td>${t.id}</td>
                        <td><input id="edit-title-${t.id}" value="${t.title}"></td>
                        <td>
                            <select id="edit-status-${t.id}" class="admin-status">
                                <option value="pending" ${t.status === 'pending' ? 'selected' : ''}>Pending</option>
                                <option value="completed" ${t.status === 'completed' ? 'selected' : ''}>Completed</option>
                            </select>
                        </td>
                        <td>
                            <button onclick="adminUpdateTask('${t.id}')" class="btn-save">Guardar</button>
                            <button onclick="deleteTask('${t.id}')" class="btn-delete">Eliminar</button>
                        </td>
                    </tr>
                `).join("")}
            </tbody>
        </table>`;
};

// Async Function to update the tasks from the user view 
async function updateTaskStatus(id, status) {
    await fetch(`${API_URL}/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
    });
    loadUserTasks();
};

// Async function to the admin can update any task or marks complete.
async function adminUpdateTask(id) {
    const title = document.getElementById(`edit-title-${id}`).value;
    const status = document.getElementById(`edit-status-${id}`).value;
    await fetch(`${API_URL}/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, status })
    });
    loadAdminMetrics();
};

// Async Function to delete a task
async function deleteTask(id) {
    if (!confirm("¿Borrar?")) return;
    await fetch(`${API_URL}/tasks/${id}`, { method: 'DELETE' });
    const user = JSON.parse(localStorage.getItem("currentUser"));
    user.role === "admin" ? loadAdminMetrics() : loadUserTasks();
};