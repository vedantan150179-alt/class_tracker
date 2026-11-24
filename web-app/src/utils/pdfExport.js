import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export function generateAttendancePdf({ className, subjectName, classStartTime, dateString, students, presence }) {
  const doc = new jsPDF();
  
  let dateObj = new Date();
  if (dateString) {
    const parts = dateString.split('-');
    if (parts.length === 3) {
      dateObj = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    }
  }
  const dateStr = dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  const timeStr = classStartTime;

  // Title
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Attendance Report', 14, 20);

  // Subtitle info
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`Class: ${className || 'N/A'}`, 14, 28);
  doc.text(`Subject: ${subjectName}`, 14, 34);
  doc.text(`Date: ${dateStr}`, 14, 40);
  doc.text(`Class start: ${timeStr}`, 14, 46);

  const presentCount = students.filter(s => presence[s.rollNumber]).length;
  const totalCount = students.length;
  doc.text(`Present: ${presentCount} / ${totalCount}`, 120, 46);

  const tableRows = students.map(s => [
    s.serialNumber || '',
    s.rollNumber || '',
    s.name || '',
    s.admissionNumber || '',
    presence[s.rollNumber] ? 'Present' : 'Absent'
  ]);

  autoTable(doc, {
    startY: 52,
    head: [['S.No', 'Roll Number', 'Name', 'SBU Admission Number', 'Status']],
    body: tableRows,
    theme: 'grid',
    headStyles: { fillColor: [67, 56, 202], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 9, cellPadding: 3 },
    didDrawPage: function (data) {
      // Teacher signature area
      const pageHeight = doc.internal.pageSize.height || doc.internal.pageSize.getHeight();
      doc.setFontSize(10);
      doc.text('Teacher signature:', 14, pageHeight - 25);
      doc.setDrawColor(180, 180, 180);
      doc.line(14, pageHeight - 15, 80, pageHeight - 15);
    }
  });

  const filenameDate = (dateString || dateObj.toISOString().slice(0, 10)).replace(/-/g, '');
  const filename = `attendance_${(className || 'class').replace(/[^a-zA-Z0-9]/g, '_')}_${filenameDate}.pdf`;

  const dataUri = doc.output('datauristring');
  
  return {
    doc,
    filename,
    dataUri,
    dateStr,
    presentCount,
    totalCount
  };
}

export function exportAttendancePdf(params) {
  const result = generateAttendancePdf(params);
  result.doc.save(result.filename);
  return result;
}

export function exportGroupsPdf({ groupSet, exportOptions }) {
  const doc = new jsPDF();
  const now = new Date(groupSet.createdAt || Date.now());
  const dateStr = now.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text(`Group Set: ${groupSet.name}`, 14, 20);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  if (groupSet.className) {
    doc.text(`Class: ${groupSet.className}`, 14, 28);
    if (groupSet.subject) {
      doc.text(`Subject: ${groupSet.subject}`, 14, 34);
      doc.text(`Created: ${dateStr}`, 14, 40);
    } else {
      doc.text(`Created: ${dateStr}`, 14, 34);
    }
  } else if (groupSet.subject) {
    doc.text(`Subject: ${groupSet.subject}`, 14, 28);
    doc.text(`Created: ${dateStr}`, 14, 34);
  } else {
    doc.text(`Created: ${dateStr}`, 14, 28);
  }

  let startY = groupSet.className ? (groupSet.subject ? 46 : 40) : (groupSet.subject ? 40 : 34);
  let serialCounter = 1;

  groupSet.groups.forEach((g) => {
    if (startY > 250) {
      doc.addPage();
      startY = 20;
    }

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(g.name, 14, startY);
    startY += 4;

    const headers = [];
    if (exportOptions.includeGroupName) headers.push('Group');
    if (exportOptions.includeSerial) headers.push('S.No');
    if (exportOptions.includeStudentName) headers.push('Student Name');
    if (exportOptions.includeRoll) headers.push('Roll Number');
    if (exportOptions.includeAdmission) headers.push('SBU Admission Number');
    if (exportOptions.includePhone) headers.push('Phone Number');

    const rows = g.members.map(m => {
      const row = [];
      if (exportOptions.includeGroupName) row.push(g.name);
      if (exportOptions.includeSerial) row.push(String(serialCounter++));
      if (exportOptions.includeStudentName) row.push(m.name || '');
      if (exportOptions.includeRoll) row.push(m.rollNumber || '');
      if (exportOptions.includeAdmission) row.push(m.admissionNumber || '');
      if (exportOptions.includePhone) row.push(m.phoneNumber || '');
      return row;
    });

    autoTable(doc, {
      startY: startY,
      head: [headers],
      body: rows,
      theme: 'grid',
      headStyles: { fillColor: [67, 56, 202], textColor: [255, 255, 255], fontStyle: 'bold' },
      styles: { fontSize: 9, cellPadding: 2.5 }
    });

    startY = doc.lastAutoTable.finalY + 12;
  });

  const filenameDate = now.toISOString().slice(0, 10).replace(/-/g, '');
  doc.save(`groups_${filenameDate}.pdf`);
}
