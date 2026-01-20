/* =========================================
   CORE UTILITIES & GLOBAL BEHAVIOR
   Database-Friendly Version
========================================= */

const $ = (id) => document.getElementById(id);

/* -----------------------------------------
   Authentication & Session Management
----------------------------------------- */
const Auth = {
  // Session keys match backend database fields
  SESSION_KEYS: {
    USER_ID: 'user_id',
    USER_ROLE: 'user_role',
    USER_EMAIL: 'user_email',
    AUTH_TOKEN: 'auth_token',
    LOGIN_TIMESTAMP: 'login_timestamp'
  },

  // Set user session data
  setSession(userData) {
    sessionStorage.setItem(this.SESSION_KEYS.USER_ID, userData.user_id);
    sessionStorage.setItem(this.SESSION_KEYS.USER_ROLE, userData.user_role);
    sessionStorage.setItem(this.SESSION_KEYS.USER_EMAIL, userData.user_email);
    sessionStorage.setItem(this.SESSION_KEYS.AUTH_TOKEN, userData.auth_token || '');
    sessionStorage.setItem(this.SESSION_KEYS.LOGIN_TIMESTAMP, new Date().toISOString());
  },

  // Get session value
  getSession(key) {
    return sessionStorage.getItem(this.SESSION_KEYS[key]);
  },

  // Clear all session data
  clearSession() {
    Object.values(this.SESSION_KEYS).forEach(key => {
      sessionStorage.removeItem(key);
    });
  },

  // Check if user is authenticated
  isAuthenticated() {
    return !!this.getSession('USER_ID') && !!this.getSession('AUTH_TOKEN');
  },

  // Get current user role
  getUserRole() {
    return this.getSession('USER_ROLE');
  },

  // Get current user email
  getUserEmail() {
    return this.getSession('USER_EMAIL');
  }
};

/* -----------------------------------------
   Header hide/show on scroll
----------------------------------------- */
(() => {
  const header = document.querySelector("header");
  if (!header) return;

  let lastScrollTop = 0;

  window.addEventListener("scroll", () => {
    const current = window.pageYOffset || document.documentElement.scrollTop;

    if (current > lastScrollTop && current > 100) {
      header.classList.add("hide");
    } else {
      header.classList.remove("hide");
    }

    lastScrollTop = current <= 0 ? 0 : current;
  });
})();

/* -----------------------------------------
   Active nav link on scroll
----------------------------------------- */
(() => {
  const sections = document.querySelectorAll("section");
  const navLinks = document.querySelectorAll(".nav-link");

  if (!sections.length || !navLinks.length) return;

  window.addEventListener("scroll", () => {
    let current = "";

    sections.forEach((section) => {
      const top = section.offsetTop - 120;
      const height = section.offsetHeight;

      if (pageYOffset >= top && pageYOffset < top + height) {
        current = section.id;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle(
        "active",
        link.getAttribute("href") === `#${current}`
      );
    });
  });
})();

/* -----------------------------------------
   Display current user info
----------------------------------------- */
function displayUserInfo() {
  const userInfoElement = $("who");
  const userEmail = Auth.getUserEmail();
  
  if (userInfoElement && userEmail) {
    userInfoElement.textContent = `(${userEmail})`;
  }
}

/* -----------------------------------------
   Setup logout functionality
----------------------------------------- */
function setupLogout() {
  const logoutBtn = $("logout-btn");
  if (!logoutBtn) return;

  logoutBtn.addEventListener("click", async () => {
    try {
      // Optional: Call backend logout endpoint
      // await fetch('/api/auth/logout', { 
      //   method: 'POST',
      //   headers: { 'Authorization': `Bearer ${Auth.getSession('AUTH_TOKEN')}` }
      // });
      
      Auth.clearSession();
      window.location.href = "index.html";
    } catch (error) {
      console.error('Logout error:', error);
      // Force logout even if API call fails
      Auth.clearSession();
      window.location.href = "index.html";
    }
  });
}

/* -----------------------------------------
   Role-based access control
----------------------------------------- */
function requireRole(requiredRole) {
  const currentRole = Auth.getUserRole();
  
  if (currentRole !== requiredRole) {
    console.warn(`Access denied. Required role: ${requiredRole}, Current role: ${currentRole}`);
    window.location.href = "index.html";
  }
}

/* -----------------------------------------
   Form helpers
----------------------------------------- */
function toggleConditionalField(checkboxId, fieldId) {
  const checkbox = $(checkboxId);
  const field = $(fieldId);
  if (!checkbox || !field) return;

  const updateFieldState = () => {
    field.disabled = !checkbox.checked;
    if (!checkbox.checked) field.value = "";
  };

  checkbox.addEventListener("change", updateFieldState);
  updateFieldState();
}

function toggleConditionalRadio(radioId, fieldId) {
  const radio = $(radioId);
  const field = $(fieldId);
  if (!radio || !field) return;

  const updateFieldState = () => {
    field.disabled = !radio.checked;
    if (!radio.checked) field.value = "";
  };

  document
    .querySelectorAll(`input[name="${radio.name}"]`)
    .forEach((r) => r.addEventListener("change", updateFieldState));

  updateFieldState();
}

function setupFormActions(formId, onResetCallback) {
  const form = $(formId);
  if (!form) return;

  const resetForm = () => {
    form.reset();
    onResetCallback?.();
  };

  $("newRequestBtn")?.addEventListener("click", () => {
    if (confirm("Start a new request?")) resetForm();
  });

  $("cancelBtn")?.addEventListener("click", () => {
    if (confirm("Cancel this request?")) resetForm();
  });
}

/* =========================================
   LOGIN PAGE
========================================= */
(() => {
  const loginForm = $("loginForm");
  if (!loginForm) return;

  // Database table structure mapping
  const USER_ROLES = {
    STUDENT: 'student',
    FACULTY: 'faculty',
    ADMIN: 'admin'
  };

  const ROLE_REDIRECTS = {
    [USER_ROLES.STUDENT]: 'student.html',
    [USER_ROLES.FACULTY]: 'faculty.html',
    [USER_ROLES.ADMIN]: 'admin.html'
  };

  // Mock data - Replace with actual API call
  const mockAccounts = [
    { 
      user_id: 1,
      user_role: USER_ROLES.STUDENT, 
      user_email: "student@smartlab.com", 
      password_hash: "student123"  // In production, this would be hashed
    },
    { 
      user_id: 2,
      user_role: USER_ROLES.FACULTY, 
      user_email: "faculty@smartlab.com", 
      password_hash: "faculty123" 
    },
    { 
      user_id: 3,
      user_role: USER_ROLES.ADMIN, 
      user_email: "admin@smartlab.com", 
      password_hash: "admin123" 
    }
  ];

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const emailInput = $("email").value.trim().toLowerCase();
    const passwordInput = $("password").value;
    const errorElement = $("errorMsg");

    try {
      // TODO: Replace with actual API call
      // const response = await fetch('/api/auth/login', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ 
      //     user_email: emailInput, 
      //     user_password: passwordInput 
      //   })
      // });
      // const userData = await response.json();

      // Mock authentication (replace with actual API)
      const userData = mockAccounts.find(
        (account) => account.user_email === emailInput && account.password_hash === passwordInput
      );

      if (!userData) {
        if (errorElement) errorElement.style.display = "block";
        return;
      }

      // Hide error message
      if (errorElement) errorElement.style.display = "none";

      // Set session data
      Auth.setSession({
        user_id: userData.user_id,
        user_role: userData.user_role,
        user_email: userData.user_email,
        auth_token: userData.auth_token || 'mock_token_' + Date.now()
      });

      // Redirect based on role
      const redirectPage = ROLE_REDIRECTS[userData.user_role];
      if (redirectPage) {
        window.location.href = redirectPage;
      } else {
        console.error('Invalid user role:', userData.user_role);
      }

    } catch (error) {
      console.error('Login error:', error);
      if (errorElement) {
        errorElement.textContent = "An error occurred. Please try again.";
        errorElement.style.display = "block";
      }
    }
  });
})();

/* -----------------------------------------
   Sidebar Tab Navigation
----------------------------------------- */
function initializeTabs() {
  const navButtons = document.querySelectorAll(".navItem");
  const contentPanels = document.querySelectorAll(".tabPanel");

  if (!navButtons.length) return;

  navButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const targetTab = button.getAttribute("data-tab");

      // Update active button state
      navButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");

      // Show/Hide content panels
      contentPanels.forEach((panel) => {
        if (panel.id === `tab-${targetTab}`) {
          panel.classList.remove("hidden");
        } else {
          panel.classList.add("hidden");
        }
      });
    });
  });
}

/* -----------------------------------------
   Sidebar Toggle (Mobile)
----------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  const sidebarToggle = document.getElementById('sidebar-toggle');
  const sidebar = document.querySelector('.sidebar');

  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      sidebar.classList.toggle('active');
    });

    // Close sidebar on outside click
    document.addEventListener('click', (e) => {
      if (!sidebar.contains(e.target) && sidebar.classList.contains('active')) {
        sidebar.classList.remove('active');
      }
    });
  }
});

/* =========================================
   SMARTLAB UTILITIES
========================================= */
const SmartLab = {
  // Initialize tab switching
  initTabs: function() {
    initializeTabs();
  },

  // Table filter utility
  // @param filterSelectId: ID of the filter dropdown
  // @param tableId: ID of the table to filter
  // @param columnIndex: Which column to filter (0-indexed)
  initTableFilter: function(filterSelectId, tableId, columnIndex) {
    const filterSelect = document.getElementById(filterSelectId);
    const table = document.getElementById(tableId);
    
    if (!filterSelect || !table) return;

    filterSelect.addEventListener('change', (e) => {
      const filterValue = e.target.value.toLowerCase();
      const tableRows = table.querySelectorAll('tbody tr');

      tableRows.forEach(row => {
        const cellValue = row.cells[columnIndex]?.innerText.toLowerCase() || '';
        
        if (filterValue === 'all' || cellValue.includes(filterValue)) {
          row.style.display = "";
        } else {
          row.style.display = "none";
        }
      });
    });
  },

  // Modal toggle utility
  toggleModal: function(modalId, show = true) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    
    if (show) {
      modal.classList.remove('hidden');
      modal.classList.add('flex-display');
    } else {
      modal.classList.add('hidden');
      modal.classList.remove('flex-display');
    }
  },

  // Format datetime for database
  formatDateTimeForDB: function(date = new Date()) {
    return date.toISOString().slice(0, 19).replace('T', ' '); // YYYY-MM-DD HH:MM:SS
  },

  // Format date for database
  formatDateForDB: function(date = new Date()) {
    return date.toISOString().split('T')[0]; // YYYY-MM-DD
  },

  // Format time for database
  formatTimeForDB: function(date = new Date()) {
    return date.toTimeString().slice(0, 8); // HH:MM:SS
  }
};

// Auto-initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  SmartLab.initTabs();
});

// Laboratory filter implementation
const labFilterSelect = document.getElementById('lab-filter');
const scheduleRows = document.querySelectorAll('#tab-schedule tbody tr');

if (labFilterSelect) {
  labFilterSelect.addEventListener('change', (e) => {
    const selectedLab = e.target.value;

    scheduleRows.forEach(row => {
      const labCell = row.cells[0]?.innerText.trim() || '';
      
      if (selectedLab === 'all' || labCell === selectedLab) {
        row.style.display = ''; 
      } else {
        row.style.display = 'none'; 
      }
    });
  });
}

/* =========================================
   LEGACY COMPATIBILITY WRAPPERS
   (Keep these for backward compatibility)
========================================= */
function setWho() { displayUserInfo(); }
function logoutSetup() { setupLogout(); }
function guardRole(role) { requireRole(role); }
function setupTabs() { initializeTabs(); }
function setupOthersToggle(chkId, txtId) { toggleConditionalField(chkId, txtId); }
function setupPurposeOthers(radioId, txtId) { toggleConditionalRadio(radioId, txtId); }
function setupNewCancel(formId, callback) { setupFormActions(formId, callback); }