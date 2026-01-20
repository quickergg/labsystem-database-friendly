/* ===============================
   SmartLab – Faculty Panel Script
   Database-Friendly Version
   =============================== */

(() => {
  // ========== INITIALIZATION ==========
  requireRole("faculty");
  displayUserInfo();
  setupLogout();
  initializeTabs();

  console.log("Faculty panel initialized.");

  // ========== DATABASE FIELD MAPPINGS ==========
  const REQUEST_FIELDS = {
    ID: 'request_id',
    USER_ID: 'user_id',
    TYPE: 'request_type',
    PARTICULARS: 'particulars',
    LAB_ID: 'lab_id',
    FACULTY_IN_CHARGE: 'faculty_in_charge',
    SUBJECT: 'subject_code',
    COURSE: 'course_code',
    YEAR: 'year_level',
    SECTION: 'section',
    USAGE_DATE: 'usage_date',
    ROOM_LOCATION: 'room_location',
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
    REJECTED: 'rejected'
  };

  const REQUEST_TYPES = {
    ROOM: 'room',
    EQUIPMENT: 'equipment',
    BOTH: 'both'
  };

  // ========== FORM ELEMENTS ==========
  const formElements = {
    requestForm: document.getElementById('facultyRequestForm'),
    labCheckbox: document.getElementById('labChk'),
    labSelect: document.getElementById('labSelect'),
    labSelectWrap: document.getElementById('labSelectWrap')
  };

  // ========== LAB SELECTION LOGIC ==========
  const updateLabSelection = () => {
    if (!formElements.labCheckbox || !formElements.labSelectWrap) return;

    const isLabSelected = formElements.labCheckbox.checked;
    formElements.labSelectWrap.style.display = isLabSelected ? 'block' : 'none';
    
    if (!isLabSelected) {
      formElements.labSelect.value = '';
    }
  };

  // Event listeners for lab selection
  formElements.labCheckbox?.addEventListener('change', updateLabSelection);
  formElements.labSelect?.addEventListener('change', updateLabSelection);

  // Initialize lab selection state
  updateLabSelection();

  // ========== FORM RESET LOGIC ==========
  setupFormActions('facultyRequestForm', () => {
    updateLabSelection();
  });

  // ========== FORM SUBMISSION ==========
  if (formElements.requestForm) {
    formElements.requestForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Collect form data
      const formData = new FormData(formElements.requestForm);
      
      // Get all checked particulars
      const particulars = [];
      formData.getAll('particulars').forEach(item => {
        particulars.push(item);
      });

      // Determine request type
      const hasLabRoom = particulars.includes('Laboratory Room/s');
      const hasEquipment = particulars.some(item => item !== 'Laboratory Room/s');
      
      let requestType = REQUEST_TYPES.EQUIPMENT;
      if (hasLabRoom && hasEquipment) {
        requestType = REQUEST_TYPES.BOTH;
      } else if (hasLabRoom) {
        requestType = REQUEST_TYPES.ROOM;
      }

      // Build request object
      const requestData = {
        [REQUEST_FIELDS.USER_ID]: Auth.getSession('USER_ID'),
        [REQUEST_FIELDS.TYPE]: requestType,
        [REQUEST_FIELDS.PARTICULARS]: JSON.stringify(particulars),
        [REQUEST_FIELDS.LAB_ID]: formData.get('labRoom') || null,
        [REQUEST_FIELDS.FACULTY_IN_CHARGE]: formData.get('facultyInCharge'),
        [REQUEST_FIELDS.SUBJECT]: formData.get('subject'),
        [REQUEST_FIELDS.COURSE]: formData.get('courseYearSection')?.split('-')[0] || '',
        [REQUEST_FIELDS.YEAR]: formData.get('courseYearSection')?.split('-')[1] || '',
        [REQUEST_FIELDS.USAGE_DATE]: formData.get('dateOfUse'),
        [REQUEST_FIELDS.ROOM_LOCATION]: formData.get('roomLocation'),
        [REQUEST_FIELDS.START_TIME]: formData.get('timeStart'),
        [REQUEST_FIELDS.END_TIME]: formData.get('timeEnd'),
        [REQUEST_FIELDS.CONTACT_DETAILS]: formData.get('contactDetails'),
        [REQUEST_FIELDS.PURPOSE]: formData.get('purpose'),
        [REQUEST_FIELDS.STATUS]: REQUEST_STATUS.PENDING,
        [REQUEST_FIELDS.CREATED_AT]: SmartLab.formatDateTimeForDB()
      };

      try {
        // TODO: Replace with actual API call
        // const response = await fetch('/api/faculty/requests', {
        //   method: 'POST',
        //   headers: {
        //     'Content-Type': 'application/json',
        //     'Authorization': `Bearer ${Auth.getSession('AUTH_TOKEN')}`
        //   },
        //   body: JSON.stringify(requestData)
        // });
        // const result = await response.json();

        console.log('Submitting faculty request:', requestData);
        
        // Add to request table in UI
        addRequestToTable(requestData);
        
        alert('Request submitted successfully! You can track it in "View Requests" tab.');
        formElements.requestForm.reset();
        updateLabSelection();

      } catch (error) {
        console.error('Error submitting request:', error);
        alert('Failed to submit request. Please try again.');
      }
    });
  }

  // ========== REQUEST TABLE MANAGEMENT ==========
  function addRequestToTable(requestData) {
    const requestTable = document.querySelector('#tab-view-requests tbody');
    if (!requestTable) return;

    const particulars = JSON.parse(requestData[REQUEST_FIELDS.PARTICULARS]).join(', ');
    const usageDate = requestData[REQUEST_FIELDS.USAGE_DATE];
    const dateFiled = requestData[REQUEST_FIELDS.CREATED_AT].split(' ')[0];
    
    const statusClass = getStatusClass(requestData[REQUEST_FIELDS.STATUS]);

    const newRow = `
      <tr data-request-id="${requestData[REQUEST_FIELDS.ID] || ''}">
        <td>${dateFiled}</td>
        <td>${particulars}</td>
        <td>${usageDate}</td>
        <td>
          <span class="pill ${statusClass}">${capitalizeFirst(requestData[REQUEST_FIELDS.STATUS])}</span>
        </td>
      </tr>
    `;

    requestTable.insertAdjacentHTML('afterbegin', newRow);
  }

  // ========== LOAD EXISTING REQUESTS ==========
  async function loadFacultyRequests() {
    try {
      // TODO: Replace with actual API call
      // const response = await fetch('/api/faculty/requests', {
      //   headers: {
      //     'Authorization': `Bearer ${Auth.getSession('AUTH_TOKEN')}`
      //   }
      // });
      // const requests = await response.json();

      // Mock data for demonstration
      const requests = [
        {
          [REQUEST_FIELDS.ID]: 1,
          [REQUEST_FIELDS.PARTICULARS]: JSON.stringify(['Laboratory Room/s', 'Projectors']),
          [REQUEST_FIELDS.USAGE_DATE]: '2025-12-21',
          [REQUEST_FIELDS.STATUS]: REQUEST_STATUS.PENDING,
          [REQUEST_FIELDS.CREATED_AT]: '2025-12-18 10:30:00'
        }
      ];

      const requestTable = document.querySelector('#tab-view-requests tbody');
      if (!requestTable) return;

      // Clear existing rows (except template)
      requestTable.innerHTML = '';

      // Populate table
      requests.forEach(request => {
        const particulars = JSON.parse(request[REQUEST_FIELDS.PARTICULARS]).join(', ');
        const dateFiled = request[REQUEST_FIELDS.CREATED_AT].split(' ')[0];
        const statusClass = getStatusClass(request[REQUEST_FIELDS.STATUS]);

        const row = `
          <tr data-request-id="${request[REQUEST_FIELDS.ID]}">
            <td>${dateFiled}</td>
            <td>${particulars}</td>
            <td>${request[REQUEST_FIELDS.USAGE_DATE]}</td>
            <td>
              <span class="pill ${statusClass}">${capitalizeFirst(request[REQUEST_FIELDS.STATUS])}</span>
            </td>
          </tr>
        `;
        requestTable.insertAdjacentHTML('beforeend', row);
      });

    } catch (error) {
      console.error('Error loading requests:', error);
    }
  }

  // ========== SCHEDULE VIEWING ==========
  async function loadLabSchedules(labId = null) {
    try {
      // TODO: Replace with actual API call
      // const url = labId 
      //   ? `/api/schedules?lab_id=${labId}`
      //   : '/api/schedules';
      // const response = await fetch(url);
      // const schedules = await response.json();

      console.log(`Loading schedules for lab: ${labId || 'all'}`);
      
      // The schedules are already in the HTML, but you can filter them here
      // if needed based on the selected lab filter

    } catch (error) {
      console.error('Error loading schedules:', error);
    }
  }

  // ========== UTILITY FUNCTIONS ==========
  function getStatusClass(status) {
    const statusMap = {
      [REQUEST_STATUS.PENDING]: 'status-pending',
      [REQUEST_STATUS.APPROVED]: 'status-approved',
      [REQUEST_STATUS.REJECTED]: 'status-rejected'
    };
    return statusMap[status] || 'status-pending';
  }

  function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  // ========== INITIALIZE ON LOAD ==========
  document.addEventListener('DOMContentLoaded', () => {
    loadFacultyRequests();
  });

})();