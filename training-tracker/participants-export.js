'use strict';

function downloadParticipants(rows, events) {
 const trainingById = new Map(events.map(event => [event.id, event]));
 const headers = [
  'Serial', 'Name', 'Designation', 'Gender', 'Training Title', 'Attended Date',
  'Type of Training', 'Training Start Date', 'Training End Date', 'Project / Programme',
  'Training Mode', 'Venue / Platform', 'Participant Type', 'Camp', 'Posting Location',
  'Email', 'Phone Number', 'Major Training Topics', 'Training Organised by',
  'Verification', 'Attendance', 'Training Materials'
 ];
 const data = rows.map((row, index) => {
  const event = trainingById.get(row.trainingId) || {};
  let materials = [];
  try {
   const files = JSON.parse(row.materials || '[]');
   if (Array.isArray(files)) materials = files.map(file => file?.name).filter(Boolean);
  } catch {
   // Older rows may have a plain-text attachment entry rather than a file list.
  }
  const dates = [...new Set([row.start, row.end].filter(Boolean))].join(' – ');
  return [
   index + 1, row.name, row.role, row.gender, row.topic, attended(row) ? dates : '',
   event.type, row.start, row.end, row.project || event.project, event.mode, event.venue,
   row.type, row.camp, row.posting, row.email, row.phone, row.majorTopics,
   row.hostOrganization, row.verification, row.attendance, materials.join(', ')
  ];
 });
 downloadSimpleWorkbook(headers,data,'Participants','Training Participants.xlsx');
}
