/* ===============================
   SmartLab – Student Panel Script
   Database-Friendly Version
   =============================== */

(() => {
  // ========== INITIALIZATION ==========
  requireRole("student");
  displayUserInfo();
  setupLogout();
  initializeTabs();

  console.log("Student panel initialized.");

  // ========== DATABASE FIELD MAPPINGS ==========
  const REQUEST_FIELDS = {
    ID: 'request_id',
    USER_ID: 'user_id',
    TYPE: 'request_type',
    PARTICULARS: 'particulars',
    EQUIPMENT_IDS: 'equipment_ids',
    FACULTY_IN_CHARGE: 'faculty_in_charge',
    SUBJECT: 'subject_code',
    COURSE: 'course_code',
    YEAR: 'year_level',
    SECTION: 'section',
    USAGE_DATE: 'usage_date',
    START_TIME: 'start_time',
    END_TIME: 'end_time',
    CONTACT_DETAILS: 'contact_details',
    PURPOSE: 'purpose',
    STATUS: 'request_status',
    REJECTION_REASON: 'rejection_reason',
    CREATED_AT: 'created_at',
    UPDATED_AT: 'updated_at'
  };

  const REQUEST_STATUS = {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
    CANCELLED: 'cancelled'
  };

  const REQUEST_TYPES = {
    EQUIPMENT: 'equipment',
    ROOM: 'room',
    BOTH: 'both'
  };

  // ========== FORM ELEMENTS ==========
  const formElements = {
    requestForm: document.getElementById('studentRequestForm'),
    requestTableBody: document.getElementById('studentRequestsBody')
  };

  // ========== FORM SUBMISSION ==========
  if (formElements.requestForm) {
    formElements.requestForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Collect form data
      const formData = new FormData(formElements.requestForm);
      
      // Get all checked equipment items
      const particulars = [];
      const equipmentCheckboxes = formData.getAll('particulars');
      equipmentCheckboxes.forEach(item => {
        particulars.push(item);
      });

      if (particulars.length === 0) {
        alert('Please select at least one item to borrow.');
        return;
      }

      // Extract course and year from combined field
      const courseYearSection = formData.get('courseYearSection');
      const [courseCode, yearLevel] = courseYearSection ? courseYearSection.split('-') : ['', ''];

      // Build request object
      const requestData = {
        [REQUEST_FIELDS.USER_ID]: Auth.getSession('USER_ID'),
        [REQUEST_FIELDS.TYPE]: REQUEST_TYPES.EQUIPMENT,
        [REQUEST_FIELDS.PARTICULARS]: JSON.stringify(particulars),
        [REQUEST_FIELDS.FACULTY_IN_CHARGE]: formData.get('facultyInCharge'),
        [REQUEST_FIELDS.SUBJECT]: formData.get('subject'),
        [REQUEST_FIELDS.COURSE]: courseCode,
        [REQUEST_FIELDS.YEAR]: yearLevel,
        [REQUEST_FIELDS.USAGE_DATE]: formData.get('dateOfUse'),
        [REQUEST_FIELDS.START_TIME]: formData.get('timeStart'),
        [REQUEST_FIELDS.END_TIME]: formData.get('timeEnd'),
        [REQUEST_FIELDS.CONTACT_DETAILS]: formData.get('contactDetails'),
        [REQUEST_FIELDS.PURPOSE]: formData.get('purpose'),
        [REQUEST_FIELDS.STATUS]: REQUEST_STATUS.PENDING,
        [REQUEST_FIELDS.CREATED_AT]: SmartLab.formatDateTimeForDB()
      };

      try {
        // TODO: Replace with actual API call
        // const response = await fetch('/api/student/requests', {
        //   method: 'POST',
        //   headers: {
        //     'Content-Type': 'application/json',
        //     'Authorization': `Bearer ${Auth.getSession('AUTH_TOKEN')}`
        //   },
        //   body: JSON.stringify(requestData)
        // });
        // const result = await response.json();

        console.log('Submitting student request:', requestData);
        
        // Add to request table
        addRequestToTable(requestData);
        
        alert('Request submitted successfully! Track your request in the "My Requests" tab.');
        formElements.requestForm.reset();

      } catch (error) {
        console.error('Error submitting request:', error);
        alert('Failed to submit request. Please try again.');
      }
    });
  }

  // ========== NEW REQUEST & CANCEL BUTTONS ==========
  const newRequestBtn = document.getElementById('newRequestBtn');
  const cancelBtn = document.getElementById('cancelBtn');

  if (newRequestBtn) {
    newRequestBtn.addEventListener('click', () => {
      if (confirm('Start a new request? This will clear the current form.')) {
        formElements.requestForm.reset();
      }
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      if (confirm('Cancel this request? All entered data will be lost.')) {
        formElements.requestForm.reset();
      }
    });
  }

  // ========== REQUEST TABLE MANAGEMENT ==========
  function addRequestToTable(requestData) {
    if (!formElements.requestTableBody) return;

    const particulars = JSON.parse(requestData[REQUEST_FIELDS.PARTICULARS]).join(', ');
    const dateFiled = requestData[REQUEST_FIELDS.CREATED_AT].split(' ')[0];
    const timeRange = `${formatTime(requestData[REQUEST_FIELDS.START_TIME])} - ${formatTime(requestData[REQUEST_FIELDS.END_TIME])}`;
    const statusClass = getStatusClass(requestData[REQUEST_FIELDS.STATUS]);

    const newRow = `
      <tr data-request-id="${requestData[REQUEST_FIELDS.ID] || ''}">
        <td>${dateFiled}</td>
        <td>${particulars}</td>
        <td>${requestData[REQUEST_FIELDS.USAGE_DATE]}</td>
        <td>${timeRange}</td>
        <td>
          <span class="pill ${statusClass}">${capitalizeFirst(requestData[REQUEST_FIELDS.STATUS])}</span>
        </td>
      </tr>
    `;

    formElements.requestTableBody.insertAdjacentHTML('afterbegin', newRow);
  }

  // ========== LOAD EXISTING REQUESTS ==========
  async function loadStudentRequests() {
    try {
      // TODO: Replace with actual API call
      // const response = await fetch('/api/student/requests', {
      //   headers: {
      //     'Authorization': `Bearer ${Auth.getSession('AUTH_TOKEN')}`
      //   }
      // });
      // const requests = await response.json();

      // Mock data for demonstration
      const requests = [
        {
          [REQUEST_FIELDS.ID]: 1,
          [REQUEST_FIELDS.PARTICULARS]: JSON.stringify(['Projector', 'HDMI Cable']),
          [REQUEST_FIELDS.USAGE_DATE]: '2026-01-22',
          [REQUEST_FIELDS.START_TIME]: '13:00:00',
          [REQUEST_FIELDS.END_TIME]: '15:00:00',
          [REQUEST_FIELDS.STATUS]: REQUEST_STATUS.PENDING,
          [REQUEST_FIELDS.CREATED_AT]: '2026-01-19 09:15:00'
        }
      ];

      if (!formElements.requestTableBody) return;

      // Clear existing rows
      formElements.requestTableBody.innerHTML = '';

      // Populate table with requests
      requests.forEach(request => {
        const particulars = JSON.parse(request[REQUEST_FIELDS.PARTICULARS]).join(', ');
        const dateFiled = request[REQUEST_FIELDS.CREATED_AT].split(' ')[0];
        const timeRange = `${formatTime(request[REQUEST_FIELDS.START_TIME])} - ${formatTime(request[REQUEST_FIELDS.END_TIME])}`;
        const statusClass = getStatusClass(request[REQUEST_FIELDS.STATUS]);

        const row = `
          <tr data-request-id="${request[REQUEST_FIELDS.ID]}">
            <td>${dateFiled}</td>
            <td>${particulars}</td>
            <td>${request[REQUEST_FIELDS.USAGE_DATE]}</td>
            <td>${timeRange}</td>
            <td>
              <span class="pill ${statusClass}">${capitalizeFirst(request[REQUEST_FIELDS.STATUS])}</span>
            </td>
          </tr>
        `;
        formElements.requestTableBody.insertAdjacentHTML('beforeend', row);
      });

    } catch (error) {
      console.error('Error loading student requests:', error);
    }
  }

  // ========== SCHEDULE VIEWING ==========
  async function loadLabSchedules() {
    try {
      // TODO: Replace with actual API call
      // const response = await fetch('/api/schedules');
      // const schedules = await response.json();

      console.log('Loading lab schedules...');
      
      // The schedules are already in the HTML
      // You can implement filtering or dynamic loading here if needed

    } catch (error) {
      console.error('Error loading schedules:', error);
    }
  }

  // ========== UTILITY FUNCTIONS ==========
  function getStatusClass(status) {
    const statusMap = {
      [REQUEST_STATUS.PENDING]: 'status-pending',
      [REQUEST_STATUS.APPROVED]: 'status-approved',
      [REQUEST_STATUS.REJECTED]: 'status-rejected',
      [REQUEST_STATUS.CANCELLED]: 'status-cancelled'
    };
    return statusMap[status] || 'status-pending';
  }

  function capitalizeFirst(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  function formatTime(timeString) {
    // Convert 24-hour time to 12-hour format with AM/PM
    if (!timeString) return '';
    
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    
    return `${displayHour}:${minutes} ${ampm}`;
  }

  // ========== INITIALIZE ON LOAD ==========
  document.addEventListener('DOMContentLoaded', () => {
    loadStudentRequests();
    loadLabSchedules();
  });

})();