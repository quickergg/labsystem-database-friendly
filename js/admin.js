/* ===============================
   SmartLab – Admin Panel Script
   Database-Friendly Version
   =============================== */

(() => {
  // ========== INITIALIZATION ==========
  requireRole("admin");
  displayUserInfo();
  setupLogout();
  initializeTabs();

  console.log("Admin panel initialized.");

  // ========== DATABASE FIELD MAPPINGS ==========
  const DB_TABLES = {
    USERS: 'users',
    SCHEDULES: 'lab_schedules',
    REQUESTS: 'requests',
    EQUIPMENT: 'equipment'
  };

  const USER_FIELDS = {
    ID: 'user_id',
    ROLE: 'user_role',
    NAME: 'full_name',
    EMAIL: 'user_email',
    PASSWORD: 'password_hash',
    COURSE: 'course_code',
    YEAR: 'year_level',
    SECTION: 'section',
    STATUS: 'account_status',
    CREATED_AT: 'created_at',
    UPDATED_AT: 'updated_at'
  };

  const SCHEDULE_FIELDS = {
    ID: 'schedule_id',
    LAB_ID: 'lab_id',
    FACULTY_NAME: 'faculty_name',
    FACULTY_ID: 'faculty_id',
    COURSE: 'course_code',
    YEAR: 'year_level',
    SECTION: 'section',
    DAY: 'day_of_week',
    START_TIME: 'start_time',
    END_TIME: 'end_time',
    CREATED_AT: 'created_at',
    UPDATED_AT: 'updated_at'
  };

  const REQUEST_FIELDS = {
    ID: 'request_id',
    USER_ID: 'user_id',
    TYPE: 'request_type', // 'room' or 'equipment'
    LAB_ID: 'lab_id',
    EQUIPMENT_ID: 'equipment_id',
    REQUEST_DATE: 'request_date',
    USAGE_DATE: 'usage_date',
    START_TIME: 'start_time',
    END_TIME: 'end_time',
    STATUS: 'request_status', // 'pending', 'approved', 'rejected'
    REJECTION_REASON: 'rejection_reason',
    CREATED_AT: 'created_at',
    UPDATED_AT: 'updated_at'
  };

  const EQUIPMENT_FIELDS = {
    ID: 'equipment_id',
    NAME: 'equipment_name',
    CATEGORY: 'category',
    QUANTITY: 'quantity_total',
    AVAILABLE: 'quantity_available',
    STATUS: 'equipment_status',
    CREATED_AT: 'created_at',
    UPDATED_AT: 'updated_at'
  };

  // ========== MODAL MANAGEMENT ==========
  const modals = {
    addAccount: document.getElementById('modal-add-account'),
    addSchedule: document.getElementById('modal-add-schedule')
  };

  const modalButtons = {
    openAddAccount: document.querySelector('#tab-users .btn-primary'),
    closeAddAccount: document.querySelector('.close-modal'),
    cancelAddAccount: document.getElementById('cancel-modal'),
    openAddSchedule: document.querySelector('#tab-schedule .btn-primary'),
    closeAddSchedule: document.querySelectorAll('.close-modal-sched')
  };

  // ========== ACCOUNT MANAGEMENT ==========
  const accountElements = {
    filter: document.getElementById('account-filter'),
    roleSelect: document.getElementById('role-select'),
    studentFields: document.getElementById('student-extra-fields'),
    form: document.getElementById('add-account-form'),
    facultyView: document.getElementById('view-faculty'),
    studentView: document.getElementById('view-students')
  };

  // Open Add Account Modal
  if (modalButtons.openAddAccount) {
    modalButtons.openAddAccount.addEventListener('click', () => {
      modals.addAccount.classList.remove('hidden');
      modals.addAccount.classList.add('flex-display');
    });
  }

  // Close Add Account Modal
  const closeAccountModal = () => {
    modals.addAccount.classList.add('hidden');
    modals.addAccount.classList.remove('flex-display');
    accountElements.form.reset();
    accountElements.studentFields.classList.add('hidden');
  };

  modalButtons.closeAddAccount?.addEventListener('click', closeAccountModal);
  modalButtons.cancelAddAccount?.addEventListener('click', closeAccountModal);

  // Toggle Student-Specific Fields
  if (accountElements.roleSelect) {
    accountElements.roleSelect.addEventListener('change', (e) => {
      const isStudent = e.target.value === 'student';
      
      if (isStudent) {
        accountElements.studentFields.classList.remove('hidden');
        document.getElementById('course-year-select').setAttribute('required', 'true');
      } else {
        accountElements.studentFields.classList.add('hidden');
        document.getElementById('course-year-select').removeAttribute('required');
      }
    });
  }

  // Account Filter Logic
  if (accountElements.filter) {
    accountElements.filter.addEventListener('change', (e) => {
      const selectedRole = e.target.value.toLowerCase();

      switch(selectedRole) {
        case 'student':
          accountElements.facultyView.classList.add('hidden');
          accountElements.studentView.classList.remove('hidden');
          break;
        case 'faculty':
          accountElements.studentView.classList.add('hidden');
          accountElements.facultyView.classList.remove('hidden');
          break;
        case 'all':
          accountElements.facultyView.classList.remove('hidden');
          accountElements.studentView.classList.remove('hidden');
          break;
        default:
          // Admin or other roles
          accountElements.facultyView.classList.remove('hidden');
          accountElements.studentView.classList.remove('hidden');
      }
    });
  }

  // Submit New Account
  if (accountElements.form) {
    accountElements.form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const formData = new FormData(accountElements.form);
      const accountData = {
        [USER_FIELDS.NAME]: formData.get('full_name') || formData.get(0),
        [USER_FIELDS.ROLE]: accountElements.roleSelect.value,
        [USER_FIELDS.EMAIL]: formData.get('email') || formData.get(1),
        [USER_FIELDS.STATUS]: 'active',
        [USER_FIELDS.CREATED_AT]: SmartLab.formatDateTimeForDB()
      };

      // Add student-specific fields
      if (accountElements.roleSelect.value === 'student') {
        const courseYear = document.getElementById('course-year-select').value;
        const [course, year] = courseYear.split('-');
        
        accountData[USER_FIELDS.COURSE] = course;
        accountData[USER_FIELDS.YEAR] = year;
      }

      try {
        // TODO: Replace with actual API call
        // const response = await fetch('/api/admin/users', {
        //   method: 'POST',
        //   headers: {
        //     'Content-Type': 'application/json',
        //     'Authorization': `Bearer ${Auth.getSession('AUTH_TOKEN')}`
        //   },
        //   body: JSON.stringify(accountData)
        // });
        // const result = await response.json();

        console.log('Creating account:', accountData);
        alert('Account created successfully!');
        closeAccountModal();
        updateDashboardStats();

      } catch (error) {
        console.error('Error creating account:', error);
        alert('Failed to create account. Please try again.');
      }
    });
  }

  // ========== SCHEDULE MANAGEMENT ==========
  const scheduleElements = {
    modal: document.getElementById('modal-add-schedule'),
    form: document.getElementById('add-schedule-form'),
    modalTitle: document.getElementById('modal-title'),
    saveButton: document.getElementById('save-btn'),
    tableBody: document.querySelector('#tab-schedule tbody')
  };

  let currentScheduleRow = null;

  // Open Add Schedule Modal
  if (modalButtons.openAddSchedule) {
    modalButtons.openAddSchedule.addEventListener('click', () => {
      scheduleElements.modal.classList.remove('hidden');
      scheduleElements.modal.classList.add('flex-display');
      scheduleElements.form.setAttribute('data-mode', 'add');
      scheduleElements.modalTitle.innerText = 'Add New Lab Schedule';
      scheduleElements.saveButton.innerText = 'Save Schedule';
    });
  }

  // Close Schedule Modal
  const closeScheduleModal = () => {
    scheduleElements.modal.classList.add('hidden');
    scheduleElements.modal.classList.remove('flex-display');
    scheduleElements.form.reset();
    scheduleElements.form.setAttribute('data-mode', 'add');
    scheduleElements.modalTitle.innerText = 'Add New Lab Schedule';
    scheduleElements.saveButton.innerText = 'Save Schedule';
    currentScheduleRow = null;
  };

  modalButtons.closeAddSchedule.forEach(btn => {
    btn.addEventListener('click', closeScheduleModal);
  });

  // Handle Schedule Edit & Delete (Event Delegation)
  if (scheduleElements.tableBody) {
    scheduleElements.tableBody.addEventListener('click', (e) => {
      const row = e.target.closest('tr');
      
      // Delete Schedule
      if (e.target.classList.contains('btnDanger')) {
        if (confirm("Are you sure you want to delete this schedule?")) {
          // TODO: Call API to delete
          // const scheduleId = row.dataset.scheduleId;
          // await fetch(`/api/admin/schedules/${scheduleId}`, { method: 'DELETE' });
          
          row.remove();
          updateDashboardStats();
        }
      }

      // Edit Schedule
      if (e.target.innerText === 'Edit') {
        currentScheduleRow = row;
        scheduleElements.form.setAttribute('data-mode', 'edit');
        scheduleElements.modalTitle.innerText = 'Edit Lab Schedule';
        scheduleElements.saveButton.innerText = 'Update Schedule';

        // Populate form with row data
        document.getElementById('sched-lab').value = row.cells[0].innerText;
        document.getElementById('sched-faculty').value = row.cells[1].innerText;
        document.getElementById('sched-section').value = row.cells[2].innerText;
        document.getElementById('sched-year').value = row.cells[3].innerText;
        document.getElementById('sched-day').value = row.cells[4].innerText;
        document.getElementById('sched-start').value = row.cells[5].innerText;
        document.getElementById('sched-end').value = row.cells[6].innerText;

        scheduleElements.modal.classList.remove('hidden');
        scheduleElements.modal.classList.add('flex-display');
      }
    });
  }

  // Submit Schedule (Add or Update)
  if (scheduleElements.form) {
    scheduleElements.form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const scheduleData = {
        [SCHEDULE_FIELDS.LAB_ID]: document.getElementById('sched-lab').value,
        [SCHEDULE_FIELDS.FACULTY_NAME]: document.getElementById('sched-faculty').value,
        [SCHEDULE_FIELDS.COURSE]: document.getElementById('sched-section').value,
        [SCHEDULE_FIELDS.YEAR]: document.getElementById('sched-year').value,
        [SCHEDULE_FIELDS.DAY]: document.getElementById('sched-day').value,
        [SCHEDULE_FIELDS.START_TIME]: document.getElementById('sched-start').value,
        [SCHEDULE_FIELDS.END_TIME]: document.getElementById('sched-end').value,
        [SCHEDULE_FIELDS.UPDATED_AT]: SmartLab.formatDateTimeForDB()
      };

      const isEditMode = scheduleElements.form.getAttribute('data-mode') === 'edit';

      try {
        if (isEditMode && currentScheduleRow) {
          // TODO: Call API to update
          // const scheduleId = currentScheduleRow.dataset.scheduleId;
          // await fetch(`/api/admin/schedules/${scheduleId}`, {
          //   method: 'PUT',
          //   body: JSON.stringify(scheduleData)
          // });

          // Update existing row
          currentScheduleRow.cells[0].innerText = scheduleData[SCHEDULE_FIELDS.LAB_ID];
          currentScheduleRow.cells[1].innerText = scheduleData[SCHEDULE_FIELDS.FACULTY_NAME];
          currentScheduleRow.cells[2].innerText = scheduleData[SCHEDULE_FIELDS.COURSE];
          currentScheduleRow.cells[3].innerText = scheduleData[SCHEDULE_FIELDS.YEAR];
          currentScheduleRow.cells[4].innerText = scheduleData[SCHEDULE_FIELDS.DAY];
          currentScheduleRow.cells[5].innerText = scheduleData[SCHEDULE_FIELDS.START_TIME];
          currentScheduleRow.cells[6].innerText = scheduleData[SCHEDULE_FIELDS.END_TIME];
          
          alert('Schedule updated successfully!');
        } else {
          // TODO: Call API to create
          // const response = await fetch('/api/admin/schedules', {
          //   method: 'POST',
          //   body: JSON.stringify(scheduleData)
          // });
          // const result = await response.json();

          scheduleData[SCHEDULE_FIELDS.CREATED_AT] = SmartLab.formatDateTimeForDB();

          // Add new row
          const newRow = `
            <tr>
              <td>${scheduleData[SCHEDULE_FIELDS.LAB_ID]}</td>
              <td>${scheduleData[SCHEDULE_FIELDS.FACULTY_NAME]}</td>
              <td>${scheduleData[SCHEDULE_FIELDS.COURSE]}</td>
              <td>${scheduleData[SCHEDULE_FIELDS.YEAR]}</td>
              <td>${scheduleData[SCHEDULE_FIELDS.DAY]}</td>
              <td>${scheduleData[SCHEDULE_FIELDS.START_TIME]}</td>
              <td>${scheduleData[SCHEDULE_FIELDS.END_TIME]}</td>
              <td>
                <button class="btn btnSmall">Edit</button>
                <button class="btn btnSmall btnDanger">Delete</button>
              </td>
            </tr>
          `;
          scheduleElements.tableBody.insertAdjacentHTML('beforeend', newRow);
          alert('Schedule added successfully!');
        }

        closeScheduleModal();
        updateDashboardStats();

      } catch (error) {
        console.error('Error saving schedule:', error);
        alert('Failed to save schedule. Please try again.');
      }
    });
  }

  // ========== DASHBOARD ANALYTICS ==========
  function updateDashboardStats() {
    // Count total users
    const facultyCount = document.querySelectorAll('#view-faculty tbody tr').length;
    const studentCount = document.querySelectorAll('#view-students tbody tr').length;
    const totalUsers = facultyCount + studentCount;

    // Count active schedules
    const scheduleCount = document.querySelectorAll('#tab-schedule tbody tr').length;

    // Count pending requests
    const roomRequests = document.querySelectorAll('#tab-requests .innerCard:first-child tbody tr').length;
    const equipRequests = document.querySelectorAll('#tab-requests .innerCard:last-child tbody tr').length;
    const totalRequests = roomRequests + equipRequests;

    // Count available equipment
    const equipmentCount = document.querySelectorAll('#tab-equipment tbody tr').length;

    // Update dashboard display
    const statsNumbers = document.querySelectorAll('.stats-number');
    if (statsNumbers.length >= 4) {
      statsNumbers[0].innerText = totalUsers;
      statsNumbers[1].innerText = scheduleCount;
      statsNumbers[2].innerText = totalRequests;
      statsNumbers[3].innerText = equipmentCount;
    }
  }

  // ========== REQUEST MANAGEMENT ==========
  const requestButtons = document.querySelectorAll('.btn-reject-trigger');
  
  requestButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const rejectionNote = btn.nextElementSibling;
      if (rejectionNote && rejectionNote.classList.contains('rejection-note')) {
        rejectionNote.classList.toggle('hidden');
      }
    });
  });

  // Close modal on outside click
  window.addEventListener('click', (e) => {
    if (e.target === modals.addAccount) closeAccountModal();
    if (e.target === scheduleElements.modal) closeScheduleModal();
  });

  // Initialize dashboard counts
  updateDashboardStats();

})();