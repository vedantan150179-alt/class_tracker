import React, { useState, useEffect } from 'react';
import { 
  CheckSquare, 
  Contact, 
  Calendar, 
  Users, 
  FolderUp, 
  ChevronRight, 
  ArrowLeft, 
  Search, 
  FileDown, 
  Plus, 
  Trash2, 
  UserPlus, 
  Copy, 
  FileSpreadsheet,
  History,
  Eye,
  Download,
  Filter,
  Moon,
  Sun,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Phone,
  MessageSquare,
  Shuffle,
  Grid
} from 'lucide-react';
import { 
  getStoredClasses,
  saveClasses,
  parseStudentsExcel, 
  generateTemplateExcel,
  exportStudentsToExcel,
  getStoredScheduleDocuments,
  addScheduleDocument,
  deleteScheduleDocument,
  getStoredGroupSets,
  saveGroupSets,
  getSavedAttendanceRecords,
  saveAttendanceRecord,
  deleteSavedAttendanceRecord,
  exportGroupsToExcel,
  getStoredTheme,
  saveTheme,
  getStoredTimetable,
  saveTimetable
} from './utils/storage';
import { exportAttendancePdf, exportGroupsPdf } from './utils/pdfExport';
import { 
  AppLogo, 
  HeroClassroomIllustration, 
  AttendanceIllustration, 
  ContactsIllustration, 
  ScheduleIllustration, 
  GroupsIllustration, 
  FilesIllustration 
} from './components/Illustrations';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('home');
  const [toastMessage, setToastMessage] = useState(null);

  // Theme state
  const [theme, setTheme] = useState(getStoredTheme);

  // App-wide state
  const [classes, setClasses] = useState({});
  const [selectedClass, setSelectedClass] = useState('');
  const [scheduleDocs, setScheduleDocs] = useState({});
  const [groupSets, setGroupSets] = useState([]);
  const [savedRecords, setSavedRecords] = useState([]);
  const [timetable, setTimetable] = useState(getStoredTimetable);

  // Attendance setup state
  const [attendanceSubject, setAttendanceSubject] = useState('');
  const [attendanceTime, setAttendanceTime] = useState('');
  const [attendanceDate, setAttendanceDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [presenceMap, setPresenceMap] = useState({});

  // Modals
  const [previewPdfRecord, setPreviewPdfRecord] = useState(null);
  const [profileStudent, setProfileStudent] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    async function loadData() {
      const cls = getStoredClasses();
      setClasses(cls);
      const classNames = Object.keys(cls);
      if (classNames.length > 0) {
        setSelectedClass(classNames[0]);
      }
      const docs = getStoredScheduleDocuments();
      setScheduleDocs(docs);
      const gs = getStoredGroupSets();
      setGroupSets(gs);
      const records = getSavedAttendanceRecords();
      setSavedRecords(records);
    }
    loadData();
  }, []);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const currentStudents = classes[selectedClass] || [];

  return (
    <div className="app-container">
      {/* Toast Notification */}
      {toastMessage && <div className="toast">{toastMessage}</div>}

      {/* Screen Routing */}
      {currentScreen === 'home' && (
        <HomeScreen 
          onNavigate={(screen) => setCurrentScreen(screen)} 
          classes={classes}
          records={savedRecords}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      )}

      {currentScreen === 'attendance_hub' && (
        <AttendanceHubScreen
          classes={classes}
          selectedClass={selectedClass}
          setSelectedClass={setSelectedClass}
          subject={attendanceSubject}
          setSubject={setAttendanceSubject}
          time={attendanceTime}
          setTime={setAttendanceTime}
          date={attendanceDate}
          setDate={setAttendanceDate}
          records={savedRecords}
          onBack={() => setCurrentScreen('home')}
          onStart={() => {
            const p = {};
            currentStudents.forEach((s) => { p[s.rollNumber] = true; });
            setPresenceMap(p);
            setCurrentScreen('attendance_marking');
          }}
          onViewRecord={(rec) => setPreviewPdfRecord(rec)}
          onDeleteRecord={(id) => {
            const updated = deleteSavedAttendanceRecord(id);
            setSavedRecords(updated);
            showToast('Attendance log entry deleted');
          }}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      )}

      {currentScreen === 'attendance_marking' && (
        <AttendanceMarkingScreen
          className={selectedClass}
          subject={attendanceSubject}
          time={attendanceTime}
          date={attendanceDate}
          students={currentStudents}
          presence={presenceMap}
          setPresence={setPresenceMap}
          onBack={() => setCurrentScreen('attendance_hub')}
          showToast={showToast}
          onSaveAttendance={(record) => {
            const updated = saveAttendanceRecord(record);
            setSavedRecords(updated);
          }}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      )}

      {currentScreen === 'contacts' && (
        <StudentContactsScreen
          classes={classes}
          selectedClass={selectedClass}
          setSelectedClass={setSelectedClass}
          students={currentStudents}
          records={savedRecords}
          onBack={() => setCurrentScreen('home')}
          showToast={showToast}
          onSelectStudent={(s) => setProfileStudent(s)}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      )}

      {currentScreen === 'schedule' && (
        <ScheduleScreen
          classes={classes}
          selectedClass={selectedClass}
          setSelectedClass={setSelectedClass}
          scheduleDocs={scheduleDocs}
          setScheduleDocs={setScheduleDocs}
          timetable={timetable}
          onBack={() => setCurrentScreen('home')}
          showToast={showToast}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      )}

      {currentScreen === 'groups' && (
        <GroupsScreen
          classes={classes}
          selectedClass={selectedClass}
          setSelectedClass={setSelectedClass}
          students={currentStudents}
          groupSets={groupSets}
          setGroupSets={(newSets) => {
            setGroupSets(newSets);
            saveGroupSets(newSets);
          }}
          onBack={() => setCurrentScreen('home')}
          showToast={showToast}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      )}

      {currentScreen === 'update_files' && (
        <UpdateFilesScreen
          classes={classes}
          setClasses={(updated) => {
            setClasses(updated);
            saveClasses(updated);
          }}
          selectedClass={selectedClass}
          setSelectedClass={setSelectedClass}
          scheduleDocs={scheduleDocs}
          setScheduleDocs={setScheduleDocs}
          onBack={() => setCurrentScreen('home')}
          showToast={showToast}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      )}

      {/* Student Profile Modal */}
      {profileStudent && (
        <StudentProfileModal
          student={profileStudent}
          className={selectedClass}
          records={savedRecords}
          onClose={() => setProfileStudent(null)}
          showToast={showToast}
        />
      )}

      {/* PDF Preview Modal */}
      {previewPdfRecord && (
        <div className="modal-overlay" onClick={() => setPreviewPdfRecord(null)}>
          <div className="modal-content" style={{ maxHeight: '90vh', height: '84vh', display: 'flex', flexDirection: 'column' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{previewPdfRecord.subject} - {previewPdfRecord.className}</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{previewPdfRecord.dateStr} • {previewPdfRecord.time} • Present: {previewPdfRecord.presentCount}/{previewPdfRecord.totalCount}</p>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <a 
                  href={previewPdfRecord.dataUri} 
                  download={previewPdfRecord.filename} 
                  className="btn btn-outline" 
                  style={{ padding: '6px 10px', fontSize: '0.85rem' }}
                >
                  <Download size={14} /> Download
                </a>
                <button className="header-btn" onClick={() => setPreviewPdfRecord(null)}>✕</button>
              </div>
            </div>
            <iframe 
              src={previewPdfRecord.dataUri} 
              title="Attendance PDF" 
              style={{ width: '100%', flex: 1, border: '1px solid var(--border)', borderRadius: 8 }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Exports the active class's student roster to an Excel (.xlsx) file with user feedback.
 */
function downloadClassStudentList(className, students, showToast) {
  if (!students || students.length === 0) {
    alert(`No students in "${className}" to download.`);
    return;
  }
  try {
    exportStudentsToExcel(className, students);
    showToast(`Downloaded student list for ${className}`);
  } catch (err) {
    alert('Failed to export student list: ' + err.message);
  }
}

/* ========================================================
   HOME SCREEN (With Live Dashboard Stats)
======================================================== */
function HomeScreen({ onNavigate, classes, records, theme, onToggleTheme }) {
  const classCount = Object.keys(classes).length;
  const totalStudents = Object.values(classes).reduce((acc, curr) => acc + (curr?.length || 0), 0);

  let totalAttended = 0;
  let totalCapacity = 0;
  records.forEach(r => {
    totalAttended += r.presentCount || 0;
    totalCapacity += r.totalCount || 0;
  });
  const overallAvg = totalCapacity > 0 ? Math.round((totalAttended / totalCapacity) * 100) : 100;

  const tiles = [
    {
      id: 'attendance_hub',
      label: 'Attendance',
      description: "Mark attendance or view logs by class and date",
      illustration: <AttendanceIllustration size={54} />
    },
    {
      id: 'contacts',
      label: 'Student Contacts',
      description: 'Directory, call/whatsapp, and attendance profiles',
      illustration: <ContactsIllustration size={54} />
    },
    {
      id: 'schedule',
      label: 'Schedule & Timetable',
      description: 'View class timetable grid or uploaded PDF',
      illustration: <ScheduleIllustration size={54} />
    },
    {
      id: 'groups',
      label: 'Groups',
      description: 'Auto or manual grouping + Excel & PDF export',
      illustration: <GroupsIllustration size={54} />
    },
    {
      id: 'update_files',
      label: 'Update Files & Classes',
      description: 'Manage classes, student Excel lists, or schedule PDF',
      illustration: <FilesIllustration size={54} />
    }
  ];

  return (
    <>
      <header className="app-header">
        <div className="brand-wrapper">
          <AppLogo size={36} />
          <div className="brand-title">
            <span>Class Tracker</span>
            <span>Academic Portal</span>
          </div>
        </div>
        <button className="header-btn" onClick={onToggleTheme} title="Toggle Dark/Light Mode">
          {theme === 'dark' ? <Sun size={20} color="#fbbf24" /> : <Moon size={20} color="#6366f1" />}
        </button>
      </header>
      <div className="app-content">
        {/* Hero Visual Card Banner */}
        <div className="hero-banner">
          <div className="hero-text">
            <h2>Welcome Back, Teacher! 👋</h2>
            <p>Track attendance, manage classes, and generate reports in seconds.</p>
          </div>
          <div className="hero-illustration">
            <AppLogo size={80} />
          </div>
        </div>

        {/* Interactive Dashboard Stats */}
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-val">{classCount}</div>
            <div className="stat-label">Classes</div>
          </div>
          <div className="stat-card">
            <div className="stat-val">{totalStudents}</div>
            <div className="stat-label">Students</div>
          </div>
          <div className="stat-card">
            <div className="stat-val" style={{ color: overallAvg >= 75 ? 'var(--success)' : 'var(--warning)' }}>
              {overallAvg}%
            </div>
            <div className="stat-label">Avg Attendance</div>
          </div>
        </div>

        {/* Home Navigation Tiles with Visual Illustrations */}
        <div className="home-tiles">
          {tiles.map((t) => (
            <button
              key={t.id}
              className="home-tile"
              onClick={() => onNavigate(t.id)}
            >
              <div style={{ flexShrink: 0 }}>
                {t.illustration}
              </div>
              <div className="home-tile-info">
                <div className="home-tile-label">{t.label}</div>
                <div className="home-tile-desc">{t.description}</div>
              </div>
              <ChevronRight className="home-tile-arrow" size={20} />
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

/* ========================================================
   ATTENDANCE HUB SCREEN
======================================================== */
function AttendanceHubScreen({
  classes,
  selectedClass,
  setSelectedClass,
  subject,
  setSubject,
  time,
  setTime,
  date,
  setDate,
  records,
  onBack,
  onStart,
  onViewRecord,
  onDeleteRecord,
  theme,
  onToggleTheme
}) {
  const [activeTab, setActiveTab] = useState('take');
  const classNames = Object.keys(classes);
  const studentCount = (classes[selectedClass] || []).length;
  const canStart = selectedClass && subject.trim() !== '' && time !== '' && studentCount > 0;

  const [logClassFilter, setLogClassFilter] = useState('all');
  const [logDateFilter, setLogDateFilter] = useState('');
  const [logSearchQuery, setLogSearchQuery] = useState('');

  const filteredRecords = records.filter(r => {
    if (logClassFilter !== 'all' && r.className !== logClassFilter) return false;
    if (logDateFilter && r.rawDate !== logDateFilter && !r.dateStr.includes(logDateFilter)) return false;
    if (logSearchQuery) {
      const q = logSearchQuery.toLowerCase();
      const matchSub = (r.subject || '').toLowerCase().includes(q);
      const matchCls = (r.className || '').toLowerCase().includes(q);
      const matchDt = (r.dateStr || '').toLowerCase().includes(q);
      if (!matchSub && !matchCls && !matchDt) return false;
    }
    return true;
  });

  return (
    <>
      <header className="app-header">
        <div className="header-left">
          <button className="header-btn" onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
          <h1 className="header-title">Attendance</h1>
        </div>
        <button className="header-btn" onClick={onToggleTheme}>
          {theme === 'dark' ? <Sun size={20} color="#fbbf24" /> : <Moon size={20} color="#6366f1" />}
        </button>
      </header>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', background: 'var(--header-bg)', padding: '0 20px' }}>
        <button
          onClick={() => setActiveTab('take')}
          style={{
            flex: 1,
            padding: '12px 8px',
            border: 'none',
            background: 'none',
            fontSize: '0.95rem',
            fontWeight: activeTab === 'take' ? 700 : 500,
            color: activeTab === 'take' ? 'var(--primary)' : 'var(--text-muted)',
            borderBottom: activeTab === 'take' ? '3px solid var(--primary)' : '3px solid transparent',
            cursor: 'pointer'
          }}
        >
          Mark Attendance
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          style={{
            flex: 1,
            padding: '12px 8px',
            border: 'none',
            background: 'none',
            fontSize: '0.95rem',
            fontWeight: activeTab === 'logs' ? 700 : 500,
            color: activeTab === 'logs' ? 'var(--primary)' : 'var(--text-muted)',
            borderBottom: activeTab === 'logs' ? '3px solid var(--primary)' : '3px solid transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6
          }}
        >
          <History size={16} /> Attendance Log ({records.length})
        </button>
      </div>

      <div className="app-content">
        {activeTab === 'take' && (
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', flex: 1 }}>
            <div>
              <div className="input-group">
                <label className="input-label">Select Class</label>
                <select
                  className="text-input"
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  style={{ fontWeight: 600, color: 'var(--primary)' }}
                >
                  {classNames.map((name) => (
                    <option key={name} value={name}>
                      {name} ({classes[name].length} students)
                    </option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label className="input-label">Subject name</label>
                <input
                  type="text"
                  className="text-input"
                  placeholder="e.g. Mathematics, Operating Systems"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: 12 }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">Attendance Date</label>
                  <input
                    type="date"
                    className="text-input"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>

                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">Class start time</label>
                  <input
                    type="time"
                    className="text-input"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ padding: 14, background: 'var(--card-hover)', borderRadius: 14, border: '1px solid var(--border)', marginTop: 8 }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Active class roster:</div>
                <div style={{ fontWeight: 700, color: 'var(--text-main)', marginTop: 2 }}>{selectedClass}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--success)', marginTop: 2 }}>
                  ✓ {studentCount} students ready (defaults all Present)
                </div>
              </div>
            </div>

            <button
              className="btn btn-primary btn-block"
              style={{ padding: '16px', marginTop: 16 }}
              disabled={!canStart}
              onClick={onStart}
            >
              Start Attendance
            </button>
          </div>
        )}

        {activeTab === 'logs' && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', flex: 1 }}>
            {/* Filter controls */}
            <div style={{ background: 'var(--card-hover)', padding: 14, borderRadius: 14, border: '1px solid var(--border)', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                <Filter size={14} /> Filter Records:
              </div>

              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: 3 }}>Class</label>
                  <select
                    className="text-input"
                    value={logClassFilter}
                    onChange={(e) => setLogClassFilter(e.target.value)}
                    style={{ padding: '8px 10px', fontSize: '0.85rem' }}
                  >
                    <option value="all">All Classes</option>
                    {classNames.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </div>

                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: 3 }}>Specific Date</label>
                  <input
                    type="date"
                    className="text-input"
                    value={logDateFilter}
                    onChange={(e) => setLogDateFilter(e.target.value)}
                    style={{ padding: '8px 10px', fontSize: '0.85rem' }}
                  />
                </div>
              </div>

              <div className="search-box" style={{ marginBottom: 0 }}>
                <Search className="search-icon" size={16} />
                <input
                  type="text"
                  className="text-input"
                  placeholder="Search subject or date keyword..."
                  value={logSearchQuery}
                  onChange={(e) => setLogSearchQuery(e.target.value)}
                  style={{ padding: '8px 12px 8px 36px', fontSize: '0.85rem' }}
                />
              </div>

              {(logClassFilter !== 'all' || logDateFilter !== '' || logSearchQuery !== '') && (
                <button
                  onClick={() => {
                    setLogClassFilter('all');
                    setLogDateFilter('');
                    setLogSearchQuery('');
                  }}
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', marginTop: 8 }}
                >
                  Clear Filters
                </button>
              )}
            </div>

            <div style={{ flex: 1, overflowY: 'auto' }}>
              {filteredRecords.length === 0 ? (
                <div className="empty-state">
                  <History size={48} className="empty-state-icon" />
                  <h4>No attendance logs found</h4>
                  <p>Attendance records will automatically appear here.</p>
                </div>
              ) : (
                filteredRecords.map((r) => (
                  <div key={r.id} className="card" style={{ marginBottom: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ flex: 1, paddingRight: 8 }}>
                        <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)' }}>{r.subject}</h4>
                        <div style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--primary)', marginTop: 1 }}>{r.className}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 3 }}>
                          📅 {r.dateStr} • ⏰ {r.time}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: 600, marginTop: 2 }}>
                          Present: {r.presentCount} / {r.totalCount} ({Math.round((r.presentCount / (r.totalCount || 1)) * 100)}%)
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <button
                          className="btn btn-primary"
                          style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                          onClick={() => onViewRecord(r)}
                        >
                          <Eye size={13} /> View PDF
                        </button>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <a
                            href={r.dataUri}
                            download={r.filename}
                            className="btn btn-outline"
                            style={{ padding: '6px 8px', fontSize: '0.78rem', flex: 1 }}
                            title="Download PDF"
                          >
                            <Download size={13} />
                          </a>
                          <button
                            className="btn btn-danger"
                            style={{ padding: '6px 8px' }}
                            onClick={() => {
                              if (confirm(`Delete attendance record for ${r.subject} (${r.dateStr})?`)) {
                                onDeleteRecord(r.id);
                              }
                            }}
                            title="Delete record"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/* ========================================================
   ATTENDANCE MARKING SCREEN (With Fast Controls & Chips)
======================================================== */
function AttendanceMarkingScreen({ className, subject, time, date, students, presence, setPresence, onBack, showToast, onSaveAttendance, theme, onToggleTheme }) {
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'present' | 'absent'
  const [keypadInput, setKeypadInput] = useState('');

  const togglePresence = (roll) => {
    setPresence((prev) => ({
      ...prev,
      [roll]: !prev[roll]
    }));
  };

  const markAll = (status) => {
    const updated = {};
    students.forEach((s) => {
      updated[s.rollNumber] = status;
    });
    setPresence(updated);
    showToast(status ? 'Marked all as Present' : 'Marked all as Absent');
  };

  // Quick Roll Keypad action (e.g. typing roll number to mark absent)
  const handleQuickKeypadSubmit = (e) => {
    e.preventDefault();
    const clean = keypadInput.trim();
    if (!clean) return;
    const student = students.find(s => s.rollNumber.toLowerCase() === clean.toLowerCase());
    if (student) {
      setPresence(prev => ({
        ...prev,
        [student.rollNumber]: !prev[student.rollNumber]
      }));
      showToast(`${student.name} marked ${!presence[student.rollNumber] ? 'Present' : 'Absent'}`);
      setKeypadInput('');
    } else {
      showToast(`Roll number "${clean}" not found`);
    }
  };

  const presentCount = students.filter(s => presence[s.rollNumber]).length;
  const absentCount = students.length - presentCount;

  // Filter students based on search and chip selection
  const filtered = students.filter((s) => {
    const isPresent = Boolean(presence[s.rollNumber]);
    if (filterMode === 'present' && !isPresent) return false;
    if (filterMode === 'absent' && isPresent) return false;

    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (s.name || '').toLowerCase().includes(q) ||
      (s.rollNumber || '').toLowerCase().includes(q) ||
      (s.admissionNumber || '').toLowerCase().includes(q)
    );
  });

  const handleExportAndSave = () => {
    try {
      const result = exportAttendancePdf({
        className,
        subjectName: subject,
        classStartTime: time,
        dateString: date,
        students,
        presence
      });

      onSaveAttendance({
        id: Date.now().toString(),
        className,
        subject,
        time,
        rawDate: date,
        dateStr: result.dateStr,
        presentCount: result.presentCount,
        totalCount: result.totalCount,
        dataUri: result.dataUri,
        filename: result.filename,
        timestamp: new Date().toISOString()
      });

      showToast('Attendance saved to Log and downloaded!');
    } catch (err) {
      alert('Error saving PDF: ' + err.message);
    }
  };

  return (
    <>
      <header className="app-header">
        <div className="header-left">
          <button className="header-btn" onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
          <div style={{ overflow: 'hidden' }}>
            <h1 className="header-title" style={{ fontSize: '1rem' }}>{className}</h1>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{subject} • {time}</p>
          </div>
        </div>
        <button className="header-btn" onClick={onToggleTheme}>
          {theme === 'dark' ? <Sun size={20} color="#fbbf24" /> : <Moon size={20} color="#6366f1" />}
        </button>
      </header>

      <div className="app-content">
        {/* Sticky Live Attendance Counter Pill Bar */}
        <div className="sticky-pill-bar">
          <div style={{ display: 'flex', gap: 8 }}>
            <span className="pill-badge pill-present">
              <CheckCircle2 size={14} /> {presentCount} Present
            </span>
            <span className="pill-badge pill-absent">
              <XCircle size={14} /> {absentCount} Absent
            </span>
          </div>
          {/* Quick Mark All Buttons */}
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className="btn btn-outline"
              style={{ padding: '4px 8px', fontSize: '0.75rem' }}
              onClick={() => markAll(true)}
              title="Mark everyone present"
            >
              All Present
            </button>
            <button
              className="btn btn-outline"
              style={{ padding: '4px 8px', fontSize: '0.75rem' }}
              onClick={() => markAll(false)}
              title="Mark everyone absent"
            >
              All Absent
            </button>
          </div>
        </div>

        {/* Quick Roll Number Input Bar */}
        <form onSubmit={handleQuickKeypadSubmit} style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <input
            type="text"
            className="text-input"
            style={{ padding: '8px 12px', fontSize: '0.85rem', flex: 1 }}
            placeholder="Type roll number and hit Enter to toggle..."
            value={keypadInput}
            onChange={(e) => setKeypadInput(e.target.value)}
          />
          <button type="submit" className="btn btn-outline" style={{ padding: '8px 14px', fontSize: '0.82rem' }}>
            Toggle
          </button>
        </form>

        {/* Status Filter Chips */}
        <div className="chip-group">
          <button
            className={`chip-btn ${filterMode === 'all' ? 'active' : ''}`}
            onClick={() => setFilterMode('all')}
          >
            All ({students.length})
          </button>
          <button
            className={`chip-btn ${filterMode === 'present' ? 'active' : ''}`}
            onClick={() => setFilterMode('present')}
          >
            Present ({presentCount})
          </button>
          <button
            className={`chip-btn ${filterMode === 'absent' ? 'active' : ''}`}
            onClick={() => setFilterMode('absent')}
          >
            Absent ({absentCount})
          </button>
        </div>

        {/* Search Input */}
        <div className="search-box">
          <Search className="search-icon" size={18} />
          <input
            type="text"
            className="text-input"
            placeholder="Search student by name, roll, admission..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Student Rows */}
        <div style={{ flex: 1, overflowY: 'auto', marginBottom: 16 }}>
          {filtered.length === 0 ? (
            <div className="empty-state">
              <p>No matching students</p>
            </div>
          ) : (
            filtered.map((s) => {
              const isPresent = Boolean(presence[s.rollNumber]);
              const initials = (s.name || '').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() || 'ST';
              return (
                <div key={s.rollNumber} className="card student-row" onClick={() => togglePresence(s.rollNumber)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="avatar-badge">{initials}</div>
                    <div className="student-info">
                      <h4>{s.name}</h4>
                      <p>{s.rollNumber} | {s.admissionNumber}</p>
                    </div>
                  </div>
                  <div className="switch-container" onClick={(e) => e.stopPropagation()}>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={isPresent}
                        onChange={() => togglePresence(s.rollNumber)}
                      />
                      <span className="slider"></span>
                    </label>
                    <span className={`switch-label ${isPresent ? 'present' : 'absent'}`}>
                      {isPresent ? 'Present' : 'Absent'}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <button className="btn btn-primary btn-block" style={{ padding: '14px' }} onClick={handleExportAndSave}>
          <FileDown size={18} />
          Save & Export Attendance PDF
        </button>
      </div>
    </>
  );
}

/* ========================================================
   STUDENT CONTACTS SCREEN (With Profile Modal)
======================================================== */
function StudentContactsScreen({ classes, selectedClass, setSelectedClass, students, records, onBack, showToast, onSelectStudent, theme, onToggleTheme }) {
  const [search, setSearch] = useState('');
  const classNames = Object.keys(classes);

  const filtered = students.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (s.name || '').toLowerCase().includes(q) ||
      (s.rollNumber || '').toLowerCase().includes(q) ||
      (s.admissionNumber || '').toLowerCase().includes(q) ||
      (s.phoneNumber || '').toLowerCase().includes(q)
    );
  });

  const copyPhone = (phone, e) => {
    e.stopPropagation();
    if (!phone) return;
    navigator.clipboard.writeText(phone);
    showToast('Phone number copied to clipboard');
  };

  return (
    <>
      <header className="app-header">
        <div className="header-left">
          <button className="header-btn" onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
          <h1 className="header-title">Student Contacts</h1>
        </div>
        <button className="header-btn" onClick={onToggleTheme}>
          {theme === 'dark' ? <Sun size={20} color="#fbbf24" /> : <Moon size={20} color="#6366f1" />}
        </button>
      </header>
      <div className="app-content">
        <div style={{ marginBottom: 12 }}>
          <label className="input-label">Select Class</label>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <select
              className="text-input"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              style={{ fontWeight: 600, color: 'var(--primary)', flex: 1 }}
            >
              {classNames.map((name) => (
                <option key={name} value={name}>
                  {name} ({classes[name].length} students)
                </option>
              ))}
            </select>
            <button
              className="btn btn-outline"
              style={{ padding: '11px 14px', whiteSpace: 'nowrap' }}
              onClick={() => downloadClassStudentList(selectedClass, students, showToast)}
              disabled={!students || students.length === 0}
              title="Download student list (.xlsx)"
            >
              <FileDown size={16} /> Export List
            </button>
          </div>
        </div>

        <div className="search-box">
          <Search className="search-icon" size={18} />
          <input
            type="text"
            className="text-input"
            placeholder="Search by name, roll, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {filtered.length === 0 ? (
            <div className="empty-state">
              <p>No contacts found in {selectedClass}</p>
            </div>
          ) : (
            filtered.map((s) => {
              const initials = (s.name || '').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() || 'ST';
              return (
                <div
                  key={s.rollNumber}
                  className="card"
                  style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  onClick={() => onSelectStudent(s)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="avatar-badge">{initials}</div>
                    <div className="student-info">
                      <h4>{s.name}</h4>
                      <p>{s.rollNumber} | {s.phoneNumber || 'No phone'}</p>
                    </div>
                  </div>
                  <button
                    className="header-btn"
                    onClick={(e) => copyPhone(s.phoneNumber, e)}
                    title="Copy Phone"
                  >
                    <Copy size={16} color="var(--text-muted)" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}

/* ========================================================
   STUDENT PROFILE MODAL
======================================================== */
function StudentProfileModal({ student, className, records, onClose, showToast }) {
  const cleanPhone = (student.phoneNumber || '').replace(/[^0-9]/g, '');

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="avatar-badge" style={{ width: 48, height: 48, fontSize: '1.2rem' }}>
              {(student.name || '').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem' }}>{student.name}</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{className}</p>
            </div>
          </div>
          <button className="header-btn" onClick={onClose}>✕</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, margin: '16px 0' }}>
          <div style={{ padding: 12, background: 'var(--card-hover)', borderRadius: 12 }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Roll Number</span>
            <strong style={{ fontSize: '1.05rem' }}>{student.rollNumber}</strong>
          </div>
          <div style={{ padding: 12, background: 'var(--card-hover)', borderRadius: 12 }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Admission No</span>
            <strong style={{ fontSize: '0.95rem' }}>{student.admissionNumber}</strong>
          </div>
        </div>

        <div style={{ padding: 14, background: 'var(--card-hover)', borderRadius: 12, marginBottom: 18 }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Phone Number</span>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
            <span style={{ fontSize: '1rem', fontWeight: 600 }}>{student.phoneNumber || 'Not provided'}</span>
            {student.phoneNumber && (
              <button
                className="btn btn-outline"
                style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                onClick={() => {
                  navigator.clipboard.writeText(student.phoneNumber);
                  showToast('Copied to clipboard');
                }}
              >
                Copy
              </button>
            )}
          </div>
        </div>

        {/* Quick Contact Action Buttons */}
        <div style={{ display: 'flex', gap: 10 }}>
          {cleanPhone ? (
            <>
              <a
                href={`tel:${cleanPhone}`}
                className="btn btn-outline"
                style={{ flex: 1, textDecoration: 'none' }}
              >
                <Phone size={16} /> Call
              </a>
              <a
                href={`https://wa.me/${cleanPhone}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary"
                style={{ flex: 1, textDecoration: 'none' }}
              >
                <MessageSquare size={16} /> WhatsApp
              </a>
            </>
          ) : (
            <button className="btn btn-outline btn-block" disabled>
              No Phone Available
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ========================================================
   SCHEDULE & TIMETABLE SCREEN (Supports Multiple Schedule Files Per Class)
======================================================== */
function ScheduleScreen({ classes, selectedClass, setSelectedClass, scheduleDocs, setScheduleDocs, timetable, onBack, showToast, theme, onToggleTheme }) {
  const [activeTab, setActiveTab] = useState('pdf'); // 'pdf' | 'timetable'
  const classNames = Object.keys(classes);
  const currentClassDocs = scheduleDocs[selectedClass] || [];
  const [selectedDocId, setSelectedDocId] = useState(() => currentClassDocs[0]?.id || null);

  // Keep selectedDocId synced when switching classes
  useEffect(() => {
    if (currentClassDocs.length > 0) {
      if (!currentClassDocs.some(d => d.id === selectedDocId)) {
        setSelectedDocId(currentClassDocs[0].id);
      }
    } else {
      setSelectedDocId(null);
    }
  }, [selectedClass, currentClassDocs]);

  const activeDoc = currentClassDocs.find(d => d.id === selectedDocId) || currentClassDocs[0] || null;

  return (
    <>
      <header className="app-header">
        <div className="header-left">
          <button className="header-btn" onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
          <h1 className="header-title">Class Schedules</h1>
        </div>
        <button className="header-btn" onClick={onToggleTheme}>
          {theme === 'dark' ? <Sun size={20} color="#fbbf24" /> : <Moon size={20} color="#6366f1" />}
        </button>
      </header>

      {/* Switcher */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', background: 'var(--header-bg)', padding: '0 20px' }}>
        <button
          onClick={() => setActiveTab('pdf')}
          style={{
            flex: 1,
            padding: '12px 8px',
            border: 'none',
            background: 'none',
            fontSize: '0.95rem',
            fontWeight: activeTab === 'pdf' ? 700 : 500,
            color: activeTab === 'pdf' ? 'var(--primary)' : 'var(--text-muted)',
            borderBottom: activeTab === 'pdf' ? '3px solid var(--primary)' : '3px solid transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6
          }}
        >
          <Calendar size={16} /> Schedule Files ({currentClassDocs.length})
        </button>
        <button
          onClick={() => setActiveTab('timetable')}
          style={{
            flex: 1,
            padding: '12px 8px',
            border: 'none',
            background: 'none',
            fontSize: '0.95rem',
            fontWeight: activeTab === 'timetable' ? 700 : 500,
            color: activeTab === 'timetable' ? 'var(--primary)' : 'var(--text-muted)',
            borderBottom: activeTab === 'timetable' ? '3px solid var(--primary)' : '3px solid transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6
          }}
        >
          <Grid size={16} /> Timetable Grid
        </button>
      </div>

      <div className="app-content" style={{ padding: activeTab === 'pdf' && activeDoc ? '12px 20px 20px 20px' : 20 }}>
        {activeTab === 'pdf' && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', flex: 1 }}>
            {/* Class Selector Bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 700, whiteSpace: 'nowrap', color: 'var(--text-main)' }}>
                Class:
              </label>
              <select
                className="text-input"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                style={{ fontWeight: 600, color: 'var(--primary)', padding: '8px 12px', flex: 1 }}
              >
                {classNames.map((name) => {
                  const count = (scheduleDocs[name] || []).length;
                  return (
                    <option key={name} value={name}>
                      {name} ({count} PDF{count === 1 ? '' : 's'})
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Document Selector Pills (when class has multiple PDFs) */}
            {currentClassDocs.length > 0 && (
              <div className="chip-group" style={{ marginBottom: 12 }}>
                {currentClassDocs.map((doc) => (
                  <button
                    key={doc.id}
                    className={`chip-btn ${doc.id === activeDoc?.id ? 'active' : ''}`}
                    onClick={() => setSelectedDocId(doc.id)}
                  >
                    📄 {doc.title}
                  </button>
                ))}
              </div>
            )}

            {activeDoc ? (
              <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                    Viewing: <strong style={{ color: 'var(--text-main)' }}>{activeDoc.title}</strong>
                  </span>
                  <a
                    href={activeDoc.dataUri}
                    download={activeDoc.fileName}
                    className="btn btn-outline"
                    style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                  >
                    <Download size={13} /> Download
                  </a>
                </div>
                <iframe
                  src={activeDoc.dataUri}
                  title={`Schedule file ${activeDoc.title}`}
                  style={{ width: '100%', height: 'calc(100vh - 220px)', border: '1px solid var(--border)', borderRadius: 12 }}
                />
              </div>
            ) : (
              <div className="empty-state" style={{ marginTop: 40 }}>
                <Calendar size={56} className="empty-state-icon" />
                <h3>No schedule files added for "{selectedClass}"</h3>
                <p>Go to "Update Files & Classes" to add new schedule PDFs for this class.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'timetable' && (
          <div>
            <div style={{ marginBottom: 12, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Weekly classroom timetable schedule:
            </div>
            <div className="timetable-grid">
              <div className="tt-cell tt-header">Time</div>
              {timetable.days.map(d => (
                <div key={d} className="tt-cell tt-header">{d}</div>
              ))}
              {timetable.slots.map((slot, i) => (
                <React.Fragment key={i}>
                  <div className="tt-cell" style={{ fontWeight: 600, fontSize: '0.72rem', background: 'var(--card-hover)' }}>{slot.time}</div>
                  <div className="tt-cell">{slot.Mon || '-'}</div>
                  <div className="tt-cell">{slot.Tue || '-'}</div>
                  <div className="tt-cell">{slot.Wed || '-'}</div>
                  <div className="tt-cell">{slot.Thu || '-'}</div>
                  <div className="tt-cell">{slot.Fri || '-'}</div>
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/* ========================================================
   GROUPS SCREEN (With Excel Export & Shuffle)
======================================================== */
function GroupsScreen({ classes, selectedClass, setSelectedClass, students, groupSets, setGroupSets, onBack, showToast, theme, onToggleTheme }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [exportModalSet, setExportModalSet] = useState(null);
  const [addStudentModal, setAddStudentModal] = useState(null);
  const classNames = Object.keys(classes);

  const [targetClass, setTargetClass] = useState(selectedClass || classNames[0] || '');
  const [setName, setSetName] = useState('');
  const [isManual, setIsManual] = useState(false);
  const [mode, setMode] = useState('size');
  const [numInput, setNumInput] = useState('');
  const [subjectInput, setSubjectInput] = useState('');
  const [manualCountInput, setManualCountInput] = useState('');

  const [exportFields, setExportFields] = useState({
    includeGroupName: true,
    includeSerial: true,
    includeStudentName: true,
    includeRoll: true,
    includeAdmission: true,
    includePhone: true,
  });

  const deleteGroupSet = (idx) => {
    if (confirm('Delete this group set? This cannot be undone.')) {
      const updated = groupSets.filter((_, i) => i !== idx);
      setGroupSets(updated);
      showToast('Group set deleted');
    }
  };

  const deleteGroup = (setIndex, groupIndex) => {
    const updated = [...groupSets];
    const groupName = updated[setIndex].groups[groupIndex].name;
    if (confirm(`Delete ${groupName}? Students will be unassigned in this set.`)) {
      updated[setIndex].groups.splice(groupIndex, 1);
      setGroupSets(updated);
      showToast(`${groupName} removed`);
    }
  };

  const handleCreateGroupSet = () => {
    if (!setName.trim()) return;
    const classPool = classes[targetClass] || [];
    if (classPool.length === 0) {
      alert(`Selected class "${targetClass}" has no students.`);
      return;
    }

    let groups = [];
    if (isManual) {
      const count = parseInt(manualCountInput, 10);
      if (isNaN(count) || count <= 0) return;
      for (let i = 1; i <= count; i++) {
        groups.push({ name: `Group ${i}`, members: [] });
      }
    } else {
      const num = parseInt(numInput, 10);
      if (isNaN(num) || num <= 0) return;

      const shuffled = [...classPool];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      if (mode === 'size') {
        const groupCount = Math.ceil(shuffled.length / num);
        for (let i = 0; i < groupCount; i++) {
          const slice = shuffled.slice(i * num, (i + 1) * num);
          groups.push({ name: `Group ${i + 1}`, members: slice });
        }
      } else {
        const groupCount = Math.min(num, shuffled.length);
        for (let i = 0; i < groupCount; i++) {
          groups.push({ name: `Group ${i + 1}`, members: [] });
        }
        shuffled.forEach((st, idx) => {
          groups[idx % groupCount].members.push(st);
        });
      }
    }

    const newSet = {
      name: setName.trim(),
      className: targetClass,
      groups,
      mode: isManual ? 'count' : mode,
      number: isManual ? parseInt(manualCountInput, 10) : parseInt(numInput, 10),
      createdAt: new Date().toISOString(),
      isManual,
      subject: subjectInput.trim()
    };

    setGroupSets([newSet, ...groupSets]);
    setModalOpen(false);
    setSetName('');
    setNumInput('');
    setSubjectInput('');
    setManualCountInput('');
    showToast('Group set created');
  };

  const executeExport = () => {
    if (!exportModalSet) return;
    try {
      exportGroupsPdf({
        groupSet: exportModalSet,
        exportOptions: exportFields
      });
      showToast('Groups exported to PDF');
      setExportModalSet(null);
    } catch (e) {
      alert('Error exporting PDF: ' + e.message);
    }
  };

  const handleExportExcel = (gs) => {
    try {
      exportGroupsToExcel(gs);
      showToast('Groups exported to Excel');
    } catch (e) {
      alert('Error exporting Excel: ' + e.message);
    }
  };

  return (
    <>
      <header className="app-header">
        <div className="header-left">
          <button className="header-btn" onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
          <h1 className="header-title">Groups</h1>
        </div>
        <button className="header-btn" onClick={onToggleTheme}>
          {theme === 'dark' ? <Sun size={20} color="#fbbf24" /> : <Moon size={20} color="#6366f1" />}
        </button>
      </header>
      <div className="app-content">
        <div style={{ flex: 1, overflowY: 'auto', marginBottom: 16 }}>
          {groupSets.length === 0 ? (
            <div className="empty-state">
              <Users size={56} className="empty-state-icon" />
              <h3>No groups created</h3>
              <p>Create randomized or manual groups for classroom activities.</p>
            </div>
          ) : (
            groupSets.map((gs, setIdx) => (
              <div key={setIdx} className="card" style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{gs.name}</h3>
                    {gs.className && <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>Class: {gs.className}</p>}
                    {gs.subject && <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Subject: {gs.subject}</p>}
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {new Date(gs.createdAt).toLocaleDateString()} • {gs.isManual ? 'Manual grouping' : gs.mode === 'size' ? `${gs.number} students / group` : `${gs.number} groups`}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-outline" style={{ padding: '6px 10px', fontSize: '0.8rem' }} onClick={() => handleExportExcel(gs)} title="Export to Excel">
                      <FileSpreadsheet size={14} /> Excel
                    </button>
                    <button className="btn btn-outline" style={{ padding: '6px 10px', fontSize: '0.8rem' }} onClick={() => setExportModalSet(gs)} title="Export to PDF">
                      <FileDown size={14} /> PDF
                    </button>
                    <button className="btn btn-danger" style={{ padding: '6px 10px' }} onClick={() => deleteGroupSet(setIdx)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
                  {gs.groups.map((g, gIdx) => (
                    <div key={gIdx} style={{ background: 'var(--card-hover)', padding: 12, borderRadius: 10, border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{g.name} ({g.members.length})</span>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {gs.isManual && (
                            <button
                              className="btn btn-outline"
                              style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                              onClick={() => setAddStudentModal({ setIndex: setIdx, groupIndex: gIdx })}
                            >
                              <UserPlus size={12} /> Add
                            </button>
                          )}
                          <button
                            className="btn btn-outline"
                            style={{ padding: '4px 8px', fontSize: '0.75rem', color: 'var(--danger)' }}
                            onClick={() => deleteGroup(setIdx, gIdx)}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>
                        {g.members.length === 0 ? (
                          <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No members yet</span>
                        ) : (
                          g.members.map((m) => (
                            <div key={m.rollNumber} style={{ padding: '2px 0' }}>
                              • {m.name} ({m.rollNumber})
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        <button className="btn btn-primary btn-block" style={{ padding: '14px' }} onClick={() => setModalOpen(true)}>
          <Plus size={18} /> Add Group Set
        </button>
      </div>

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>New Group Set</h3>
              <button className="header-btn" onClick={() => setModalOpen(false)}>✕</button>
            </div>

            <div className="input-group">
              <label className="input-label">Select Class for Grouping</label>
              <select
                className="text-input"
                value={targetClass}
                onChange={(e) => setTargetClass(e.target.value)}
                style={{ fontWeight: 600, color: 'var(--primary)' }}
              >
                {classNames.map((name) => (
                  <option key={name} value={name}>
                    {name} ({classes[name].length} students)
                  </option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <label className="input-label">Group set name</label>
              <input
                type="text"
                className="text-input"
                placeholder="e.g. Lab Project 1"
                value={setName}
                onChange={(e) => setSetName(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Manual grouping</span>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={isManual}
                  onChange={(e) => setIsManual(e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>

            {isManual ? (
              <>
                <div className="input-group">
                  <label className="input-label">Subject</label>
                  <input
                    type="text"
                    className="text-input"
                    value={subjectInput}
                    onChange={(e) => setSubjectInput(e.target.value)}
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Number of groups</label>
                  <input
                    type="number"
                    className="text-input"
                    placeholder="e.g. 5"
                    value={manualCountInput}
                    onChange={(e) => setManualCountInput(e.target.value)}
                  />
                </div>
              </>
            ) : (
              <>
                <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="groupMode"
                      checked={mode === 'size'}
                      onChange={() => setMode('size')}
                    />
                    Group size
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="groupMode"
                      checked={mode === 'count'}
                      onChange={() => setMode('count')}
                    />
                    Number of groups
                  </label>
                </div>
                <div className="input-group">
                  <label className="input-label">
                    {mode === 'size' ? 'Students per group' : 'Number of groups'}
                  </label>
                  <input
                    type="number"
                    className="text-input"
                    value={numInput}
                    onChange={(e) => setNumInput(e.target.value)}
                  />
                </div>
              </>
            )}

            <button
              className="btn btn-primary btn-block"
              style={{ marginTop: 8 }}
              onClick={handleCreateGroupSet}
            >
              Create
            </button>
          </div>
        </div>
      )}

      {addStudentModal && (
        <AddStudentToGroupModal
          classPool={classes[groupSets[addStudentModal.setIndex]?.className] || students}
          groupSet={groupSets[addStudentModal.setIndex]}
          groupIndex={addStudentModal.groupIndex}
          onClose={() => setAddStudentModal(null)}
          onAdd={(student) => {
            const updated = [...groupSets];
            updated[addStudentModal.setIndex].groups[addStudentModal.groupIndex].members.push(student);
            setGroupSets(updated);
            showToast(`Added ${student.name}`);
            setAddStudentModal(null);
          }}
        />
      )}

      {exportModalSet && (
        <div className="modal-overlay" onClick={() => setExportModalSet(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Export fields</h3>
              <button className="header-btn" onClick={() => setExportModalSet(null)}>✕</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
              {[
                ['includeGroupName', 'Group Name/Number'],
                ['includeSerial', 'S.No'],
                ['includeStudentName', 'Student Name'],
                ['includeRoll', 'Roll Number'],
                ['includeAdmission', 'SBU Admission Number'],
                ['includePhone', 'Phone Number'],
              ].map(([key, label]) => (
                <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={exportFields[key]}
                    onChange={(e) => setExportFields({ ...exportFields, [key]: e.target.checked })}
                  />
                  <span style={{ fontSize: '0.95rem' }}>{label}</span>
                </label>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setExportModalSet(null)}>
                Cancel
              </button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={executeExport}>
                Export
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function AddStudentToGroupModal({ classPool, groupSet, groupIndex, onClose, onAdd }) {
  const [search, setSearch] = useState('');
  
  const assignedRolls = new Set();
  groupSet.groups.forEach((g) => {
    g.members.forEach((m) => assignedRolls.add(m.rollNumber));
  });

  const available = classPool.filter((s) => !assignedRolls.has(s.rollNumber));
  const filtered = available.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (s.name || '').toLowerCase().includes(q) ||
      (s.rollNumber || '').toLowerCase().includes(q) ||
      (s.admissionNumber || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Add student to {groupSet.groups[groupIndex].name}</h3>
          <button className="header-btn" onClick={onClose}>✕</button>
        </div>
        <div className="search-box">
          <Search className="search-icon" size={18} />
          <input
            type="text"
            className="text-input"
            placeholder="Search by name, roll, admission"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div style={{ maxHeight: 300, overflowY: 'auto' }}>
          {filtered.length === 0 ? (
            <p style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)' }}>
              {available.length === 0 ? 'All students in this class already assigned' : 'No matching student'}
            </p>
          ) : (
            filtered.map((s) => (
              <div
                key={s.rollNumber}
                className="card"
                style={{ cursor: 'pointer', padding: '10px 14px' }}
                onClick={() => onAdd(s)}
              >
                <div style={{ fontWeight: 600 }}>{s.name}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{s.rollNumber} • {s.admissionNumber}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

/* ========================================================
   UPDATE FILES & CLASSES SCREEN (Supports Multiple Schedule Files Per Class)
======================================================== */
function UpdateFilesScreen({ classes, setClasses, selectedClass, setSelectedClass, scheduleDocs, setScheduleDocs, onBack, showToast, theme, onToggleTheme }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [isAddingClass, setIsAddingClass] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [isAddingDoc, setIsAddingDoc] = useState(false);

  const classNames = Object.keys(classes);
  const currentClassDocs = scheduleDocs[selectedClass] || [];

  const handleScheduleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      alert('Please upload a .pdf file');
      return;
    }
    if (!selectedClass) {
      alert('Please select or add a class first');
      return;
    }
    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const title = docTitle.trim() || file.name.replace(/\.[^/.]+$/, '');
      const updated = addScheduleDocument(selectedClass, {
        title,
        fileName: file.name,
        dataUri: event.target.result
      });
      setScheduleDocs(updated);
      setIsProcessing(false);
      setDocTitle('');
      setIsAddingDoc(false);
      showToast(`Added "${title}" for ${selectedClass}!`);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveDoc = (docId, title) => {
    if (confirm(`Remove schedule file "${title}"?`)) {
      const updated = deleteScheduleDocument(selectedClass, docId);
      setScheduleDocs(updated);
      showToast(`Removed "${title}"`);
    }
  };

  const handleExcelUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.xlsx') && !file.name.toLowerCase().endsWith('.xls')) {
      alert('Please select an Excel (.xlsx) file');
      return;
    }

    if (!selectedClass) {
      alert('Please select or add a class first.');
      return;
    }

    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = parseStudentsExcel(event.target.result);
        const updated = {
          ...classes,
          [selectedClass]: parsed
        };
        setClasses(updated);
        showToast(`Loaded ${parsed.length} students into "${selectedClass}"!`);
      } catch (err) {
        alert('Failed to parse Excel: ' + err.message);
      } finally {
        setIsProcessing(false);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleAddClass = () => {
    const name = newClassName.trim();
    if (!name) return;
    if (classes[name]) {
      alert('A class with this name already exists.');
      return;
    }
    const updated = {
      ...classes,
      [name]: []
    };
    setClasses(updated);
    setSelectedClass(name);
    setNewClassName('');
    setIsAddingClass(false);
    showToast(`Class "${name}" created`);
  };

  const handleDeleteClass = (className) => {
    if (classNames.length <= 1) {
      alert('You must have at least one class.');
      return;
    }
    if (confirm(`Delete class "${className}" and its student list?`)) {
      const updated = { ...classes };
      delete updated[className];
      setClasses(updated);
      setSelectedClass(Object.keys(updated)[0]);
      showToast(`Deleted class "${className}"`);
    }
  };

  return (
    <>
      <header className="app-header">
        <div className="header-left">
          <button className="header-btn" onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
          <h1 className="header-title">Update Files & Classes</h1>
        </div>
        <button className="header-btn" onClick={onToggleTheme}>
          {theme === 'dark' ? <Sun size={20} color="#fbbf24" /> : <Moon size={20} color="#6366f1" />}
        </button>
      </header>
      <div className="app-content">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 12 }}>
          {/* Class Manager Section */}
          <div className="card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontWeight: 700, fontSize: '1rem' }}>Active Class Selection</span>
              <button
                className="btn btn-outline"
                style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                onClick={() => setIsAddingClass(!isAddingClass)}
              >
                <Plus size={14} /> Add New Class
              </button>
            </div>

            {isAddingClass && (
              <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                <input
                  type="text"
                  className="text-input"
                  placeholder="e.g. CSE - 4th Year (Sec A)"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                />
                <button className="btn btn-primary" onClick={handleAddClass}>Save</button>
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <select
                className="text-input"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                style={{ fontWeight: 600, color: 'var(--primary)', flex: 1 }}
              >
                {classNames.map((name) => (
                  <option key={name} value={name}>
                    {name} ({classes[name]?.length || 0} students)
                  </option>
                ))}
              </select>
              <button
                className="btn btn-danger"
                style={{ padding: '10px 12px' }}
                onClick={() => handleDeleteClass(selectedClass)}
                title="Delete this class"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 8 }}>
              Manage student roster and schedule files for <strong>{selectedClass}</strong>.
            </p>
          </div>

          {/* Student List Excel Upload */}
          <label className="card" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 16 }}>
            <div className="home-tile-icon" style={{ background: 'var(--success-light)', color: 'var(--success)' }}>
              <FileSpreadsheet size={28} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '1rem' }}>Upload Student List for {selectedClass}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Replace the .xlsx student list for this class</div>
            </div>
            <ChevronRight size={18} color="var(--text-muted)" />
            <input type="file" accept=".xlsx, .xls" style={{ display: 'none' }} onChange={handleExcelUpload} />
          </label>

          {/* Student List Excel Download */}
          <div
            className="card"
            style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 16 }}
            onClick={() => downloadClassStudentList(selectedClass, classes[selectedClass] || [], showToast)}
          >
            <div className="home-tile-icon" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
              <Download size={28} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '1rem' }}>Download Student List for {selectedClass} (.xlsx)</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Export current roster ({classes[selectedClass]?.length || 0} students) to Excel
              </div>
            </div>
            <ChevronRight size={18} color="var(--text-muted)" />
          </div>

          {/* MULTI-SCHEDULE PDF REPOSITORY FOR THIS CLASS */}
          <div className="card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div>
                <span style={{ fontWeight: 700, fontSize: '1rem' }}>Schedule Files ({selectedClass})</span>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  Add multiple schedule documents (e.g. Theory, Labs, Exams)
                </p>
              </div>
              <button
                className="btn btn-primary"
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                onClick={() => setIsAddingDoc(!isAddingDoc)}
              >
                <Plus size={14} /> Add New PDF
              </button>
            </div>

            {/* Add New PDF Form */}
            {isAddingDoc && (
              <div style={{ background: 'var(--card-hover)', padding: 14, borderRadius: 12, marginBottom: 14, border: '1px solid var(--border)' }}>
                <label className="input-label" style={{ fontSize: '0.8rem' }}>Schedule Title / Description</label>
                <input
                  type="text"
                  className="text-input"
                  placeholder="e.g. Lab Timetable, Semester 5 Schedule..."
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  style={{ marginBottom: 10, fontSize: '0.88rem' }}
                />
                <label className="btn btn-primary btn-block" style={{ cursor: 'pointer', padding: '10px' }}>
                  Choose & Upload PDF
                  <input type="file" accept="application/pdf" style={{ display: 'none' }} onChange={handleScheduleUpload} />
                </label>
              </div>
            )}

            {/* List of uploaded schedule files for this class */}
            {currentClassDocs.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center', padding: '12px 0' }}>
                No schedule PDFs added for this class yet. Click "Add New PDF" above.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {currentClassDocs.map((doc) => (
                  <div key={doc.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--card-hover)', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--border)' }}>
                    <div style={{ overflow: 'hidden', paddingRight: 8 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        📄 {doc.title}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {doc.fileName} • {new Date(doc.uploadedAt).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      className="btn btn-danger"
                      style={{ padding: '6px 8px' }}
                      onClick={() => handleRemoveDoc(doc.id, doc.title)}
                      title="Remove PDF"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Template Download */}
          <div
            className="card"
            style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 16 }}
            onClick={() => {
              generateTemplateExcel();
              showToast('Student list template downloaded');
            }}
          >
            <div className="home-tile-icon" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
              <FileDown size={28} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '1rem' }}>Download Student List Template (.xlsx)</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Get an empty Excel with required headers</div>
            </div>
            <ChevronRight size={18} color="var(--text-muted)" />
          </div>

          {isProcessing && (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: 12 }}>Processing file...</p>
          )}

          <div style={{ marginTop: 12, padding: 16, background: 'var(--card-hover)', borderRadius: 12, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <strong>Expected Excel Columns:</strong><br />
            <code>S.No | Roll Number | Name | SBU Admission Number | Phone</code>
          </div>
        </div>
      </div>
    </>
  );
}
