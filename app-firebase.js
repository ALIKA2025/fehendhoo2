
// Fehendhoo 2.0 — Firebase-enabled app (Google Sign-In + Firestore)
// Uses compat libraries for simpler migration.

const app = firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

const THREADS_COL = 'threads';
const COMPLAINTS_COL = 'complaints';
const OPENINGS_COL = 'openings';
const FINANCE_COL = 'finance';
const RULES_COL = 'rules';

const btnLogin = document.getElementById('btn-login');
const btnLogout = document.getElementById('btn-logout');
const userNameSpan = document.getElementById('user-name');

function show(elem){ elem.style.display = 'block'; }
function hide(elem){ elem.style.display = 'none'; }

// Auth handlers
btnLogin.addEventListener('click', () => {
  const provider = new firebase.auth.GoogleAuthProvider();
  auth.signInWithPopup(provider).catch(e=>alert('Sign-in error: '+e.message));
});
btnLogout.addEventListener('click', () => auth.signOut());

auth.onAuthStateChanged(user=>{
  if(user){
    userNameSpan.textContent = user.displayName || user.email;
    show(btnLogout); hide(btnLogin);
    initRealtimeListeners();
  } else {
    userNameSpan.textContent = '';
    show(btnLogin); hide(btnLogout);
    detachRealtimeListeners();
    renderSignedOutState();
  }
});

// Navigation
function $ (sel){ return document.querySelector(sel); }
function $all(sel){ return Array.from(document.querySelectorAll(sel)); }
$all('main .page').forEach(p=>p.style.display='none');
$('#feed-section').style.display='block';

document.getElementById('nav-feed').addEventListener('click', ()=>goTo('feed'));
document.getElementById('nav-new').addEventListener('click', ()=>goTo('new'));
document.getElementById('nav-complaint').addEventListener('click', ()=>goTo('complaint'));
document.getElementById('nav-data').addEventListener('click', ()=>goTo('data'));

function goTo(page){
  $all('main .page').forEach(p=>p.style.display='none');
  if(page==='feed') $('#feed-section').style.display='block';
  if(page==='new') $('#new-section').style.display='block';
  if(page==='complaint') $('#complaint-section').style.display='block';
  if(page==='data') $('#data-section').style.display='block';
}

// Templates
const threadTpl = document.getElementById('thread-template');

// Firestore listeners references for cleanup
let listeners = [];

function initRealtimeListeners(){
  // threads
  const tUnsub = db.collection(THREADS_COL).orderBy('created', 'desc')
    .onSnapshot(snap => {
      renderThreads(snap.docs.map(d=>({id:d.id,...d.data()})));
    }, err => console.error('threads listener', err));
  listeners.push(tUnsub);

  // openings
  const oUnsub = db.collection(OPENINGS_COL).orderBy('date','desc')
    .onSnapshot(snap => {
      renderOpenings(snap.docs.map(d=>({id:d.id,...d.data()})));
    });
  listeners.push(oUnsub);

  // complaints
  const cUnsub = db.collection(COMPLAINTS_COL).orderBy('created','desc')
    .onSnapshot(snap => {
      renderComplaints(snap.docs.map(d=>({id:d.id,...d.data()})));
    });
  listeners.push(cUnsub);

  // finance
  const fUnsub = db.collection(FINANCE_COL).orderBy('year','desc')
    .onSnapshot(snap => {
      renderFinance(snap.docs.map(d=>({id:d.id,...d.data()})));
    });
  listeners.push(fUnsub);

  // rules
  const rUnsub = db.collection(RULES_COL).orderBy('title')
    .onSnapshot(snap => {
      renderRules(snap.docs.map(d=>({id:d.id,...d.data()})));
    });
  listeners.push(rUnsub);
}

function detachRealtimeListeners(){
  listeners.forEach(unsub=>unsub && unsub());
  listeners = [];
}

// Render functions
function renderThreads(items){
  const container = document.getElementById('feed-list');
  container.innerHTML = '';
  if(items.length===0){ container.innerHTML = '<p>No threads yet.</p>'; return; }
  items.forEach(thread=>{
    const el = threadTpl.content.cloneNode(true);
    el.querySelector('.title').textContent = thread.title;
    el.querySelector('.meta').textContent = (thread.category||'') + ' • ' + new Date(thread.created).toLocaleString();
    el.querySelector('.content').textContent = thread.content;
    const upCount = el.querySelector('.up-count');
    const downCount = el.querySelector('.down-count');
    upCount.textContent = thread.up || 0;
    downCount.textContent = thread.down || 0;
    el.querySelector('.vote-up').addEventListener('click', ()=>castVote(thread.id, 'up'));
    el.querySelector('.vote-down').addEventListener('click', ()=>castVote(thread.id, 'down'));
    el.querySelector('.open-votes').addEventListener('click', ()=>alert('Votes: ▲ '+(thread.up||0)+'  ▼ '+(thread.down||0)));
    container.appendChild(el);
  });
}

function renderOpenings(items){
  const container = document.getElementById('openings-list');
  container.innerHTML = '';
  items.forEach(o=>{
    const d = document.createElement('div');
    d.className = 'thread';
    d.innerHTML = `<strong>${o.title}</strong><div class="meta">${o.date||''}</div>`;
    container.appendChild(d);
  });
}

function renderComplaints(items){
  const container = document.getElementById('complaint-list');
  container.innerHTML = '';
  if(items.length===0) { container.innerHTML = '<p>No complaints yet.</p>'; return; }
  items.forEach(c=>{
    const d = document.createElement('div');
    d.className = 'thread';
    d.innerHTML = `<div class="meta">${c.authorName||'Anonymous'} • ${new Date(c.created).toLocaleString()}</div><p>${c.text}</p>`;
    container.appendChild(d);
  });
}

function renderFinance(items){
  const container = document.getElementById('finance-data');
  container.innerHTML = '';
  if(items.length===0){ container.innerHTML = '<p>No finance data published.</p>'; return; }
  const table = document.createElement('table');
  table.innerHTML = '<thead><tr><th>Year</th><th>Item</th><th>Amount</th></tr></thead>';
  const tbody = document.createElement('tbody');
  items.forEach(f=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${f.year||''}</td><td>${f.item||''}</td><td>${f.amount||''}</td>`;
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  container.appendChild(table);
}

function renderRules(items){
  const container = document.getElementById('rules-list');
  container.innerHTML = '';
  items.forEach(r=>{
    const d = document.createElement('div');
    d.className = 'thread';
    d.innerHTML = `<strong>${r.title}</strong><div class="meta">Rule ID: ${r.id||''}</div><p>${r.text||''}</p>`;
    container.appendChild(d);
  });
}

// Actions: posting threads, complaints, voting
document.getElementById('thread-form').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const user = auth.currentUser;
  if(!user){ alert('Please sign in to post.'); return; }
  const data = {
    title: document.getElementById('thread-title').value,
    content: document.getElementById('thread-content').value,
    category: document.getElementById('thread-category').value,
    created: Date.now(),
    authorUid: user.uid,
    authorName: user.displayName || user.email,
    up: 0,
    down: 0
  };
  await db.collection(THREADS_COL).add(data);
  e.target.reset();
  goTo('feed');
});

document.getElementById('complaint-form').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const user = auth.currentUser;
  if(!user){ alert('Please sign in to submit a complaint.'); return; }
  const data = {
    title: document.getElementById('complaint-title').value || '',
    text: document.getElementById('complaint-text').value,
    created: Date.now(),
    authorUid: user.uid,
    authorName: user.displayName || user.email
  };
  await db.collection(COMPLAINTS_COL).add(data);
  e.target.reset();
  goTo('complaint');
});

// Simple voting: increment atomically with transaction
async function castVote(threadId, type){
  const user = auth.currentUser;
  if(!user){ alert('Sign in to vote'); return; }
  const docRef = db.collection(THREADS_COL).doc(threadId);
  try {
    await db.runTransaction(async (tx)=>{
      const doc = await tx.get(docRef);
      if(!doc.exists) throw 'Thread removed';
      const data = doc.data();
      if(type==='up'){
        tx.update(docRef, { up: (data.up||0) + 1 });
      } else {
        tx.update(docRef, { down: (data.down||0) + 1 });
      }
    });
  } catch(e){
    console.error('vote error', e);
    alert('Could not record vote: '+e);
  }
}

// Signed-out view
function renderSignedOutState(){
  document.getElementById('feed-list').innerHTML = '<p>Please sign in to see and post content.</p>';
  document.getElementById('openings-list').innerHTML = '';
  document.getElementById('complaint-list').innerHTML = '';
  document.getElementById('finance-data').innerHTML = '';
  document.getElementById('rules-list').innerHTML = '';
}

// Startup
function start(){
  // nothing to do — waits for auth change to attach listeners
}
start();
