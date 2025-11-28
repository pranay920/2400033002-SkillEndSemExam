const form = document.getElementById('feedbackForm');
const msg = document.getElementById('message');
const downloadBtn = document.getElementById('downloadBtn');
const clearBtn = document.getElementById('clearBtn');
const STORAGE_KEY = 'studentFeedbackResponses';

function showMessage(text, timeout=3000){
  msg.textContent = text;
  setTimeout(()=>{ msg.textContent = ''; }, timeout);
}

function loadResponses(){
  try{
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  }catch(e){
    return [];
  }
}

function saveResponses(arr){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
}

form.addEventListener('submit', e=>{
  e.preventDefault();
  const data = {
    name: document.getElementById('name').value.trim(),
    email: document.getElementById('email').value.trim(),
    course: document.getElementById('course').value.trim(),
    rating: document.getElementById('rating').value,
    comments: document.getElementById('comments').value.trim(),
    submittedAt: new Date().toISOString()
  };

  const arr = loadResponses();
  arr.push(data);
  saveResponses(arr);

  form.reset();
  showMessage('Thank you! Feedback saved locally.');
});

function toCSV(rows){
  if(!rows || rows.length===0) return '';
  const keys = Object.keys(rows[0]);
  const escape = s => '"' + String(s).replace(/"/g,'""') + '"';
  const lines = [keys.map(k=>escape(k)).join(',')];
  for(const r of rows){
    lines.push(keys.map(k=>escape(r[k] ?? '')).join(','));
  }
  return lines.join('\n');
}

downloadBtn.addEventListener('click', ()=>{
  const arr = loadResponses();
  if(arr.length===0){ showMessage('No responses to download.'); return; }
  const csv = toCSV(arr);
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'student_feedback.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showMessage('CSV download started.');
});

clearBtn.addEventListener('click', ()=>{
  if(!confirm('Clear all saved feedback? This cannot be undone.')) return;
  localStorage.removeItem(STORAGE_KEY);
  showMessage('All responses cleared.');
});
