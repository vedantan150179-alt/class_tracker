import * as XLSX from 'xlsx';

const DB_CLASSES_KEY = 'attendance_app_classes_data';
const DB_SCHEDULES_KEY = 'attendance_app_class_schedules_map';
const DB_SCHEDULE_DOCS_KEY = 'attendance_app_class_schedule_documents_v2';
const DB_GROUPS_KEY = 'attendance_app_groups_data';
const DB_SAVED_ATTENDANCE_KEY = 'attendance_app_saved_attendance_records';
const DB_THEME_KEY = 'attendance_app_theme';
const DB_TIMETABLE_KEY = 'attendance_app_timetable_grid';

// Helper to clean values (handles .0 floats)
export function cleanTextValue(value) {
  if (value === null || value === undefined) return '';
  let text = '';
  if (typeof value === 'number') {
    if (Number.isInteger(value) || value === Math.round(value)) {
      text = Math.trunc(value).toString();
    } else {
      text = value.toString();
    }
  } else {
    text = String(value);
  }
  text = text.trim();
  if (text.endsWith('.0')) {
    const possibleInt = text.slice(0, -2);
    if (possibleInt.length > 0 && /^-?\d+$/.test(possibleInt)) {
      return possibleInt;
    }
  }
  return text;
}

// Default initial classes with sample student lists
const DEFAULT_CLASSES = {
  'CSE - 3rd Year (Sec A)': [
    { serialNumber: '1', rollNumber: '101', name: 'Aarav Sharma', admissionNumber: 'SBU2024001', phoneNumber: '+91 98765 43210' },
    { serialNumber: '2', rollNumber: '102', name: 'Ananya Verma', admissionNumber: 'SBU2024002', phoneNumber: '+91 98765 43211' },
    { serialNumber: '3', rollNumber: '103', name: 'Devendra Patel', admissionNumber: 'SBU2024003', phoneNumber: '+91 98765 43212' },
    { serialNumber: '4', rollNumber: '104', name: 'Ishaan Gupta', admissionNumber: 'SBU2024004', phoneNumber: '+91 98765 43213' }
  ],
  'CSE - 3rd Year (Sec B)': [
    { serialNumber: '1', rollNumber: '201', name: 'Kavya Singh', admissionNumber: 'SBU2024005', phoneNumber: '+91 98765 43214' },
    { serialNumber: '2', rollNumber: '202', name: 'Meera Iyer', admissionNumber: 'SBU2024006', phoneNumber: '+91 98765 43215' },
    { serialNumber: '3', rollNumber: '203', name: 'Rohan Deshmukh', admissionNumber: 'SBU2024007', phoneNumber: '+91 98765 43216' },
    { serialNumber: '4', rollNumber: '204', name: 'Sanya Malhotra', admissionNumber: 'SBU2024008', phoneNumber: '+91 98765 43217' }
  ]
};

// Retrieve all classes: Map of { className: Student[] }
export function getStoredClasses() {
  const data = localStorage.getItem(DB_CLASSES_KEY);
  if (data) {
    try {
      const parsed = JSON.parse(data);
      if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
        return parsed;
      }
    } catch (e) {
      console.error('Error parsing stored classes', e);
    }
  }
  return DEFAULT_CLASSES;
}

export function saveClasses(classesObj) {
  localStorage.setItem(DB_CLASSES_KEY, JSON.stringify(classesObj));
}

export function parseStudentsExcel(arrayBuffer) {
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('No sheets found in Excel file');
  }
  const worksheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

  const students = [];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length === 0) continue;
    if (i === 0) continue; // Skip header row

    const serial = cleanTextValue(row[0]);
    const roll = cleanTextValue(row[1]);
    const name = cleanTextValue(row[2]);
    const admission = cleanTextValue(row[3]);
    const phone = cleanTextValue(row[4]);

    if (!serial && !roll && !name && !admission) continue;

    students.push({
      serialNumber: serial,
      rollNumber: roll,
      name: name,
      admissionNumber: admission,
      phoneNumber: phone
    });
  }

  if (students.length === 0) {
    throw new Error('No student data found. Ensure the Excel has Roll and Name in the first columns.');
  }

  return students;
}

function writeClassListWorkbook(rows, filename) {
  const wsData = [
    ['S.No', 'Roll Number', 'Name', 'SBU Admission Number', 'Phone'],
    ...rows
  ];
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Class List');
  XLSX.writeFile(wb, filename);
}

export function generateTemplateExcel() {
  writeClassListWorkbook(
    [['1', '101', 'Sample Student', 'SBU2024001', '+91 99999 99999']],
    'class_list_template.xlsx'
  );
}

export function exportStudentsToExcel(className, students) {
  if (!students || students.length === 0) {
    throw new Error('No students available to export for this class.');
  }
  const rows = students.map((s, idx) => [
    s.serialNumber || String(idx + 1),
    s.rollNumber || '',
    s.name || '',
    s.admissionNumber || '',
    s.phoneNumber || ''
  ]);
  const safeName = (className || 'class')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'class';
  writeClassListWorkbook(rows, `${safeName}_student_list.xlsx`);
}

export function exportGroupsToExcel(groupSet) {
  const rows = [
    ['Group Set:', groupSet.name],
    ['Class:', groupSet.className || 'N/A'],
    ['Subject:', groupSet.subject || 'N/A'],
    ['Created:', new Date(groupSet.createdAt || Date.now()).toLocaleDateString()],
    [],
    ['Group', 'S.No', 'Student Name', 'Roll Number', 'SBU Admission Number', 'Phone Number']
  ];

  let serial = 1;
  groupSet.groups.forEach((g) => {
    g.members.forEach((m) => {
      rows.push([
        g.name,
        serial++,
        m.name || '',
        m.rollNumber || '',
        m.admissionNumber || '',
        m.phoneNumber || ''
      ]);
    });
  });

  const ws = XLSX.utils.aoa_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Groups');
  XLSX.writeFile(wb, `${groupSet.name.replace(/[^a-zA-Z0-9]/g, '_')}_groups.xlsx`);
}

/**
 * Schedule Documents Repository:
 * {
 *   [className: string]: Array<{
 *      id: string,
 *      title: string,
 *      fileName: string,
 *      dataUri: string,
 *      uploadedAt: string
 *   }>
 * }
 */
export function getStoredScheduleDocuments() {
  const data = localStorage.getItem(DB_SCHEDULE_DOCS_KEY);
  if (data) {
    try {
      const parsed = JSON.parse(data);
      if (parsed && typeof parsed === 'object') return parsed;
    } catch (_) {}
  }

  // Fallback migration from single map or legacy key
  const legacyMap = localStorage.getItem(DB_SCHEDULES_KEY);
  if (legacyMap) {
    try {
      const parsed = JSON.parse(legacyMap);
      const migrated = {};
      Object.keys(parsed).forEach(cls => {
        if (parsed[cls]) {
          migrated[cls] = [{
            id: 'legacy-1',
            title: `${cls} Schedule`,
            fileName: 'schedule.pdf',
            dataUri: parsed[cls],
            uploadedAt: new Date().toISOString()
          }];
        }
      });
      return migrated;
    } catch (_) {}
  }
  return {};
}

export function addScheduleDocument(className, { title, fileName, dataUri }) {
  const docs = getStoredScheduleDocuments();
  const classDocs = docs[className] || [];
  const newDoc = {
    id: Date.now().toString(),
    title: title.trim() || fileName,
    fileName,
    dataUri,
    uploadedAt: new Date().toISOString()
  };
  const updated = {
    ...docs,
    [className]: [newDoc, ...classDocs]
  };
  localStorage.setItem(DB_SCHEDULE_DOCS_KEY, JSON.stringify(updated));
  return updated;
}

export function deleteScheduleDocument(className, docId) {
  const docs = getStoredScheduleDocuments();
  const classDocs = docs[className] || [];
  const updatedDocs = classDocs.filter(d => d.id !== docId);
  const updated = {
    ...docs,
    [className]: updatedDocs
  };
  localStorage.setItem(DB_SCHEDULE_DOCS_KEY, JSON.stringify(updated));
  return updated;
}

export function getStoredGroupSets() {
  const data = localStorage.getItem(DB_GROUPS_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data) || [];
  } catch (e) {
    return [];
  }
}

export function saveGroupSets(groupSets) {
  localStorage.setItem(DB_GROUPS_KEY, JSON.stringify(groupSets));
}

// Saved Attendance PDF Records History
export function getSavedAttendanceRecords() {
  const data = localStorage.getItem(DB_SAVED_ATTENDANCE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data) || [];
  } catch (e) {
    return [];
  }
}

export function saveAttendanceRecord(record) {
  const existing = getSavedAttendanceRecords();
  const updated = [record, ...existing].slice(0, 50);
  localStorage.setItem(DB_SAVED_ATTENDANCE_KEY, JSON.stringify(updated));
  return updated;
}

export function deleteSavedAttendanceRecord(id) {
  const existing = getSavedAttendanceRecords();
  const updated = existing.filter(r => r.id !== id);
  localStorage.setItem(DB_SAVED_ATTENDANCE_KEY, JSON.stringify(updated));
  return updated;
}

// Theme
export function getStoredTheme() {
  return localStorage.getItem(DB_THEME_KEY) || 'light';
}

export function saveTheme(theme) {
  localStorage.setItem(DB_THEME_KEY, theme);
}

// Interactive Timetable Grid
export function getStoredTimetable() {
  const data = localStorage.getItem(DB_TIMETABLE_KEY);
  if (data) {
    try {
      return JSON.parse(data);
    } catch (_) {}
  }
  return {
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    slots: [
      { time: '09:00 - 10:00', Mon: 'Maths (L1)', Tue: 'OS (Lab)', Wed: 'Maths (L1)', Thu: 'DBMS (L2)', Fri: 'AI (L3)' },
      { time: '10:00 - 11:00', Mon: 'DBMS (L2)', Tue: 'OS (Lab)', Wed: 'AI (L3)', Thu: 'Maths (L1)', Fri: 'Networks' },
      { time: '11:15 - 12:15', Mon: 'OS (L2)', Tue: 'DBMS (L2)', Wed: 'Networks', Thu: 'AI (L3)', Fri: 'Soft Skills' },
      { time: '01:00 - 02:00', Mon: 'Library', Tue: 'Maths (Tut)', Wed: 'DBMS Lab', Thu: 'Sports', Fri: 'Seminar' }
    ]
  };
}

export function saveTimetable(timetable) {
  localStorage.setItem(DB_TIMETABLE_KEY, JSON.stringify(timetable));
}
