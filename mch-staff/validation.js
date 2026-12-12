const mchInstitutions = ['Save The Children', 'PHD'];
const mchStations = ['Camp-21', 'Camp-4', 'Camp-5', 'Camp-12', 'PHD-Cox-Office', 'SCI-Cox-Office'];
const mchFields = {
  fullName: 120, nickName: 80, institution: 40, designation: 120, station: 40,
  department: 120, responsibilities: 350, phone: 11, secondaryPhone: 25,
  email: 254, secondaryEmail: 254, comments: 750
};
const mchRequired = ['fullName', 'institution', 'designation', 'station', 'department', 'responsibilities', 'phone', 'email'];
const mchEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function mchCheck(input) {
  const values = {};
  const errors = {};
  for (const [name, limit] of Object.entries(mchFields)) {
    const raw = input?.[name];
    const value = typeof raw === 'string' ? raw.trim().replace(/\s+/g, ' ') : '';
    values[name] = value;
    if (!value && mchRequired.includes(name)) errors[name] = 'Complete this field.';
    if (value.length > limit) errors[name] = 'Keep this within ' + limit + ' characters.';
  }
  if (values.institution && !mchInstitutions.includes(values.institution)) errors.institution = 'Choose an institution.';
  if (values.station && !mchStations.includes(values.station)) errors.station = 'Choose a working station.';
  if (values.phone && !/^01[0-9]{9}$/.test(values.phone)) errors.phone = 'Enter 11 digits starting with 01.';
  if (values.secondaryPhone && !/^\+?[0-9][0-9 ().-]{5,24}$/.test(values.secondaryPhone)) errors.secondaryPhone = 'Enter a valid contact number.';
  for (const name of ['email', 'secondaryEmail']) {
    if (values[name] && !mchEmail.test(values[name])) errors[name] = 'Enter a valid email address.';
  }
  if (values.designation && !/^[\p{L}\p{M}][\p{L}\p{M}\p{N} .,&()/’'\-]*$/u.test(values.designation)) {
    errors.designation = 'Enter a job title using letters, numbers, and standard punctuation.';
  }
  if (input?.consent !== true) errors.consent = 'Confirm consent before submitting.';
  return { values, errors };
}
