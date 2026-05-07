const form = document.querySelector('#leave-form');
const preview = document.querySelector('#letter-preview');
const dayCount = document.querySelector('#day-count');
const message = document.querySelector('#form-message');
const copyBtn = document.querySelector('#copyBtn');
const printBtn = document.querySelector('#printBtn');

const requiredFields = [
  'studentName',
  'classSection',
  'parentName',
  'recipientName',
  'schoolName',
  'city',
  'startDate',
  'endDate'
];

const reasonNotes = {
  'Sick Leave': 'Attached is the medical certificate for your reference, if required by the school.',
  'Urgent Piece of Work': 'We regret the short notice and will ensure all missed classwork is completed promptly.',
  'Family Function': 'We will ensure the student catches up on all missed assignments promptly.'
};

const collectFormData = () => Object.fromEntries(new FormData(form).entries());

const titleCase = (value) => value
  .trim()
  .replace(/\s+/g, ' ')
  .split(' ')
  .map((word) => word ? `${word.charAt(0).toUpperCase()}${word.slice(1).toLowerCase()}` : '')
  .join(' ');

const cleanSentence = (value) => value.trim().replace(/\s+/g, ' ');

const formatDate = (value) => {
  if (!value) {
    return '';
  }

  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date(`${value}T00:00:00`));
};

const calculateLeaveDays = (startDate, endDate) => {
  if (!startDate || !endDate) {
    return 0;
  }

  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  const millisecondsPerDay = 1000 * 60 * 60 * 24;
  return Math.floor((end - start) / millisecondsPerDay) + 1;
};

const normalizeData = (data) => ({
  studentName: titleCase(data.studentName || 'your child'),
  classSection: cleanSentence(data.classSection || 'the mentioned class').toUpperCase(),
  parentName: titleCase(data.parentName || 'Parent / Guardian'),
  recipientName: titleCase(data.recipientName || 'Teacher'),
  recipientRole: data.recipientRole || 'Class Teacher',
  schoolName: titleCase(data.schoolName || 'School Name'),
  city: titleCase(data.city || 'City'),
  startDate: formatDate(data.startDate),
  endDate: formatDate(data.endDate),
  reason: data.reason || 'Sick Leave',
  tone: data.tone || 'formal',
  additionalDetails: cleanSentence(data.additionalDetails || ''),
  leaveDays: calculateLeaveDays(data.startDate, data.endDate)
});

const validateData = (data) => {
  const missingField = requiredFields.find((field) => !data[field]?.trim());

  if (missingField) {
    return 'Please complete every required field before generating the note.';
  }

  if (calculateLeaveDays(data.startDate, data.endDate) < 1) {
    return 'End date cannot be earlier than start date.';
  }

  return '';
};

const buildFormalTemplate = (data) => `To,
The ${data.recipientRole},
${data.schoolName},
${data.city}.

Subject: Leave Application for ${data.studentName}

Respected ${data.recipientName},

I am writing to request a leave of absence for my child, ${data.studentName}, who studies in Class ${data.classSection}. They will be unable to attend school from ${data.startDate} to ${data.endDate} due to ${data.reason.toLowerCase()}.

This leave covers ${data.leaveDays} ${data.leaveDays === 1 ? 'day' : 'days'}. ${reasonNotes[data.reason]}
${data.additionalDetails ? `\nNote: ${data.additionalDetails}` : ''}

Thank you for your understanding and support.

Sincerely,
${data.parentName}`;

const buildCasualTemplate = (data) => `Hello ${data.recipientName},

This is ${data.parentName}, parent/guardian of ${data.studentName} from Class ${data.classSection}. ${data.studentName} will be absent from ${data.startDate} to ${data.endDate} because of ${data.reason.toLowerCase()}.

Duration: ${data.leaveDays} ${data.leaveDays === 1 ? 'day' : 'days'}.
${reasonNotes[data.reason]}
${data.additionalDetails ? `\nExtra detail: ${data.additionalDetails}` : ''}

Thank you for your understanding.`;

const buildTemplate = (data) => data.tone === 'casual'
  ? buildCasualTemplate(data)
  : buildFormalTemplate(data);

const renderPreview = (shouldValidate = false) => {
  const rawData = collectFormData();
  const error = validateData(rawData);
  const data = normalizeData(rawData);
  const letter = buildTemplate(data);

  preview.textContent = letter;
  preview.classList.toggle('casual', data.tone === 'casual');
  dayCount.textContent = `${Math.max(data.leaveDays, 0)} ${data.leaveDays === 1 ? 'day' : 'days'}`;

  if (shouldValidate && error) {
    message.textContent = error;
    message.className = 'form-message error';
    return false;
  }

  if (shouldValidate) {
    message.textContent = 'Leave note generated successfully.';
    message.className = 'form-message success';
  } else if (!message.classList.contains('success')) {
    message.textContent = '';
    message.className = 'form-message';
  }

  return !error;
};

form.addEventListener('submit', (event) => {
  event.preventDefault();
  renderPreview(true);
});

const copyLetterToClipboard = async (text) => {
  if (navigator.clipboard) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const temporaryCopyField = document.createElement('textarea');
  temporaryCopyField.value = text;
  temporaryCopyField.setAttribute('readonly', '');
  temporaryCopyField.style.position = 'fixed';
  temporaryCopyField.style.opacity = '0';
  document.body.appendChild(temporaryCopyField);
  temporaryCopyField.select();
  document.execCommand('copy');
  document.body.removeChild(temporaryCopyField);
};

const syncEndDateMinimum = () => {
  const startDate = form.elements.startDate.value;
  form.elements.endDate.min = startDate;
};

form.addEventListener('input', () => renderPreview(false));
form.addEventListener('change', () => {
  syncEndDateMinimum();
  renderPreview(false);
});

copyBtn.addEventListener('click', async () => {
  if (!renderPreview(true)) {
    return;
  }

  await copyLetterToClipboard(preview.textContent);
  message.textContent = 'Copied the generated note to your clipboard.';
  message.className = 'form-message success';
});

printBtn.addEventListener('click', () => {
  if (renderPreview(true)) {
    window.print();
  }
});

syncEndDateMinimum();
renderPreview(false);
