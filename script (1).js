const userData = {};
let obStep = 0;
const choices = { goal: null, level: null, diet: null };

function goTo(from, to) {
  document.getElementById(from).classList.remove('active');
  document.getElementById(to).classList.add('active');
}

function selectChoice(type, val, el) {
  choices[type] = val;
  el.closest('.choices-grid').querySelectorAll('.choice-btn').forEach(b => b.classList.remove('selected'));
  el.classList.add('selected');
}

function obNext() {
  if (obStep === 0) {
    const name = document.getElementById('name').value;
    const weight = document.getElementById('weight').value;
    const height = document.getElementById('height').value;
    const age = document.getElementById('age').value;
    if (!name || !weight || !height || !age) { alert('Please fill in all fields'); return; }
    userData.name = name;
    userData.weight = parseFloat(weight);
    userData.height = parseFloat(height);
    userData.age = parseInt(age);
    userData.bf = parseFloat(document.getElementById('bf').value) || 15;
    userData.gender = document.getElementById('gender').value;
  }
  if (obStep === 1 && !choices.goal) { alert('Please select a goal'); return; }
  if (obStep === 2) {
    userData.traindays = parseInt(document.getElementById('traindays').value);
    if (!choices.level) choices.level = 'intermediate';
  }
  if (obStep === 3) {
    if (!choices.diet) { alert('Please select a diet type'); return; }
    userData.goal = choices.goal;
    userData.level = choices.level;
    userData.diet = choices.diet;
    userData.allergies = document.getElementById('allergies').value;
    userData.targetweight = parseFloat(document.getElementById('targetweight').value) || null;
    buildPlan();
    return;
  }
  obStep++;
  document.getElementById('step' + (obStep-1)).classList.remove('active');
  document.getElementById('step' + obStep).classList.add('active');
  document.getElementById('dot' + obStep).classList.add('done');
  document.getElementById('btn-back').style.visibility = 'visible';
  if (obStep === 3) document.getElementById('btn-next').textContent = 'Build My Plan →';
}

function obBack() {
  if (obStep === 0) return;
  document.getElementById('step' + obStep).classList.remove('active');
  obStep--;
  document.getElementById('step' + obStep).classList.add('active');
  document.getElementById('dot' + (obStep+1)).classList.remove('done');
  if (obStep === 0) document.getElementById('btn-back').style.visibility = 'hidden';
  document.getElementById('btn-next').textContent = 'Next →';
}

function calcMacros() {
  const w = userData.weight, h = userData.height, a = userData.age, g = userData.gender;
  let bmr = g === 'male' ? 10*w + 6.25*h - 5*a + 5 : 10*w + 6.25*h - 5*a - 161;
  const activityMult = userData.traindays >= 5 ? 1.55 : userData.traindays >= 4 ? 1.475 : 1.375;
  let tdee = Math.round(bmr * activityMult);
  const goal = userData.goal;
  if (goal === 'bulk') tdee += 400;
  else if (goal === 'cut') tdee -= 400;
  else if (goal === 'recomp') tdee += 50;
  const lbm = w * (1 - userData.bf / 100);
  const protein = Math.round(lbm * 2.2);
  const fats = Math.round(tdee * 0.25 / 9);
  const carbs = Math.round((tdee - protein * 4 - fats * 9) / 4);
  return { kcal: tdee, protein, carbs, fats };
}

function buildPlan() {
  const overlay = document.getElementById('loading-overlay');
  const texts = ['Calculating your macros...', 'Building your meal plan...', 'Designing your workout split...', 'Finalising your AI coach...'];
  overlay.classList.add('show');
  let ti = 0;
  const tInterval = setInterval(() => {
    ti++;
    if (ti < texts.length) document.getElementById('loading-text').textContent = texts[ti];
  }, 500);
  setTimeout(() => {
    clearInterval(tInterval);
    overlay.classList.remove('show');
    populateDashboard();
    goTo('onboarding', 'dashboard');
  }, 2200);
}

function populateDashboard() {
  const m = calcMacros();
  userData.macros = m;
  document.getElementById('sb-name').textContent = userData.name;
  document.getElementById('sb-goal').textContent = { bulk:'Bulk up', cut:'Cut fat', recomp:'Recomposition', maintain:'Maintain & perform' }[userData.goal];
  document.getElementById('ov-greeting').textContent = 'Hey, ' + userData.name;
  document.getElementById('ov-sub').textContent = userData.weight + 'kg · ' + userData.height + 'cm · ' + { bulk:'Lean bulk', cut:'Fat loss', recomp:'Recomposition', maintain:'Maintenance' }[userData.goal];
  document.getElementById('ov-kcal').textContent = m.kcal;
  document.getElementById('ov-prot').textContent = m.protein + 'g';
  document.getElementById('ov-carbs').textContent = m.carbs + 'g';
  document.getElementById('ov-fats').textContent = m.fats + 'g';
  buildSchedule();
  buildMealTimeline(m);
  buildDietPanel(m);
  buildWorkoutPanel();
  initChat();
}

function buildSchedule() {
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const td = userData.traindays;
  let trainDays, labels;
  if (td >= 5) { trainDays = [0,1,2,3,4]; labels = ['Push','Pull','Legs','Upper','Lower','Rest','Rest']; }
  else if (td === 4) { trainDays = [1,3,4,6]; labels = ['Rest','Chest','Rest','Back','Legs','Rest','Shoulders']; }
  else { trainDays = [1,3,5]; labels = ['Rest','Full A','Rest','Full B','Rest','Full C','Rest']; }
  const c = document.getElementById('ws-days');
  c.innerHTML = '';
  days.forEach((d, i) => {
    const isTrain = trainDays.includes(i);
    c.innerHTML += `<div class="ws-day ${isTrain?'train':'rest'}"><div class="ws-day-name">${d}</div><div class="ws-day-label">${labels[i]||'Rest'}</div></div>`;
  });
}

function buildMealTimeline(m) {
  const perMeal = Math.round(m.kcal / 3);
  const meals = [
    { name: 'Breakfast', desc: 'Protein oats + banana + nuts', kcal: Math.round(perMeal * 0.85) },
    { name: 'Lunch', desc: 'Masala chicken rice bowl', kcal: Math.round(perMeal * 1.1) },
    { name: 'Dinner', desc: 'Grilled chicken + rice + salad', kcal: Math.round(perMeal * 1.05) },
  ];
  const c = document.getElementById('meal-timeline');
  c.innerHTML = meals.map(ml => `<div class="meal-row"><div class="meal-left"><div class="meal-dot"></div><div><div class="meal-name">${ml.name}</div><div class="meal-desc">${ml.desc}</div></div></div><div class="meal-kcal">${ml.kcal} kcal</div></div>`).join('');
}

function buildDietPanel(m) {
  const diet = userData.diet;
  const protein = diet === 'veg' ? 'paneer / tofu' : diet === 'vegan' ? 'tofu / tempeh' : 'chicken breast';
  const p3 = Math.round(m.protein / 3);
  const recipes = [
    { badge: 'breakfast', title: 'Protein oats with banana & nuts', kcal: Math.round(m.kcal*0.22), p: p3-5, c: Math.round(m.carbs*0.28), f: Math.round(m.fats*0.2), ingredients: `80–100g rolled oats, 300ml whole milk, 30g whey protein, 1–2 bananas, 20–30g mixed nuts, 15g honey, cinnamon` },
    { badge: 'lunch', title: `Masala ${protein} rice bowl`, kcal: Math.round(m.kcal*0.35), p: p3+10, c: Math.round(m.carbs*0.38), f: Math.round(m.fats*0.3), ingredients: `${Math.round(userData.weight*2.5)}g ${protein}, 90g basmati rice (dry), tomato, onion, garlic-ginger paste, Greek yogurt, spices` },
    { badge: 'dinner', title: `Grilled ${protein} + rice + salad`, kcal: Math.round(m.kcal*0.28), p: p3+5, c: Math.round(m.carbs*0.3), f: Math.round(m.fats*0.28), ingredients: `${Math.round(userData.weight*2.3)}g ${protein}, 80g basmati rice, cucumber, tomato, salad greens, olive oil, lemon juice` },
  ];
  let html = '';
  recipes.forEach(r => {
    html += `<div class="recipe-card"><div class="rc-header"><div class="rc-title">${r.title}</div><span class="rc-badge ${r.badge}">${r.badge}</span></div><div class="rc-macros"><span class="rc-macro"><strong>${r.kcal}</strong> kcal</span><span class="rc-macro"><strong>${r.p}g</strong> protein</span><span class="rc-macro"><strong>${r.c}g</strong> carbs</span><span class="rc-macro"><strong>${r.f}g</strong> fats</span></div><div class="rc-ingredients">${r.ingredients}</div></div>`;
  });
  const snackKcal = m.kcal - Math.round(m.kcal*0.22) - Math.round(m.kcal*0.35) - Math.round(m.kcal*0.28);
  html += `<div class="recipe-card" style="border-color:rgba(200,241,53,0.15)"><div class="rc-header"><div class="rc-title">Snacks (fill the gap)</div><span class="rc-badge lunch">snacks</span></div><div class="rc-macros"><span class="rc-macro"><strong>~${Math.max(0,snackKcal)}</strong> kcal target</span></div><div class="rc-ingredients">Protein shake with milk, banana, handful of nuts, Greek yogurt — spread across mid-morning and pre/post workout</div></div>`;
  document.getElementById('diet-content').innerHTML = html;
}

function buildWorkoutPanel() {
  const td = userData.traindays;
  let workouts;
  if (td >= 5) {
    workouts = [
      { day: 'Day 1 — Push', tip: 'Chest, shoulders, triceps. Heaviest pressing of the week.', exercises: [['Barbell bench press','Main compound — full ROM','4 x 6–8'],['Incline dumbbell press','Upper chest focus','4 x 8–10'],['Overhead press','Strict form, brace core','4 x 6–8'],['Cable fly','Squeeze at centre','3 x 12–15'],['Lateral raise','To shoulder height only','4 x 15–20'],['Tricep pushdown','Elbows locked in','3 x 12–15']] },
      { day: 'Day 2 — Pull', tip: 'Back and biceps. Feel the stretch on every rep.', exercises: [['Deadlift','Drive through heels','4 x 5–6'],['Bent over row','45° torso, pull to chest','4 x 8–10'],['Lat pulldown','Full stretch at top','3 x 10–12'],['Cable row','Squeeze shoulder blades','3 x 10–12'],['Dumbbell curl','No swinging','3 x 10–12'],['Hammer curl','Builds arm width','3 x 12']] },
      { day: 'Day 3 — Legs', tip: 'Most testosterone-releasing session. No skipping.', exercises: [['Back squat','Below parallel, brace hard','5 x 5–8'],['Romanian deadlift','Slow eccentric, feel the stretch','4 x 8–10'],['Leg press','Full depth','4 x 10–12'],['Leg curl','Full ROM','3 x 12–15'],['Calf raise','Pause at top','4 x 15–20']] },
      { day: 'Day 4 — Upper', tip: 'Volume day — moderate weight, more reps.', exercises: [['Incline bench press','Control the descent','4 x 8–10'],['Seated cable row','Chest up throughout','4 x 10–12'],['Dumbbell press','Full ROM','3 x 10–12'],['Face pull','Rear delt health','3 x 15'],['EZ bar curl','Pause at top','3 x 10–12'],['Skull crushers','Slow eccentric','3 x 10–12']] },
      { day: 'Day 5 — Lower', tip: 'Second leg session — more quad and hamstring volume.', exercises: [['Front squat / goblet squat','Quad-dominant','4 x 8–10'],['Walking lunges','Long stride, knee off floor','3 x 12 each'],['Leg extension','Full extension, squeeze','3 x 12–15'],['Leg curl','Controlled','3 x 12–15'],['Calf raise','Heavy and slow','4 x 15–20']] },
    ];
  } else if (td === 4) {
    workouts = [
      { day: 'Chest + Triceps', tip: 'Push day. Bench press is your main event — everything else supports it.', exercises: [['Barbell bench press','Main compound — full ROM','4 x 6–8'],['Incline dumbbell press','Upper chest, controlled','4 x 8–10'],['Cable chest fly','Squeeze at centre','3 x 12–15'],['Dips','Lean forward for chest','3 x 10–12'],['Tricep pushdown','Elbows fixed','3 x 12–15'],['Overhead tricep ext.','Full stretch at bottom','3 x 10–12']] },
      { day: 'Back + Biceps', tip: 'Pull day. Deadlift first when you are freshest and strongest.', exercises: [['Deadlift','King of mass — brace and drive','4 x 5–6'],['Bent over row','45° angle, pull to chest','4 x 8–10'],['Lat pulldown','Full stretch at top','3 x 10–12'],['Seated cable row','Squeeze shoulder blades','3 x 10–12'],['Alternating dumbbell curl','No swinging','3 x 10–12'],['Hammer curl','Arm width builder','3 x 12'],['Face pull','Shoulder health — don\'t skip','3 x 15']] },
      { day: 'Legs', tip: 'No skipping legs. At taller heights, depth is everything on squats.', exercises: [['Back squat','Below parallel, brace hard','5 x 5–8'],['Romanian deadlift','Slow eccentric, hamstring stretch','4 x 8–10'],['Leg press','Shoulder width, full depth','4 x 10–12'],['Walking lunges','Long stride, knee off floor','3 x 12 each'],['Leg curl','Full ROM','3 x 12–15'],['Calf raise','Pause at top 2 sec','4 x 15–20']] },
      { day: 'Shoulders + Arms', tip: 'Wide shoulders change how you look. Prioritise lateral raises and OHP every week.', exercises: [['Seated overhead press','Brace core, no lower back arch','4 x 6–8'],['Lateral raise','Raise to shoulder height only','4 x 15–20'],['Front raise','Alternate arms, no momentum','3 x 12'],['Reverse pec deck','Rear delt squeeze','3 x 15'],['EZ bar curl','Pause at top','3 x 10–12'],['Skull crushers','Slow eccentric','3 x 10–12'],['Dumbbell shrugs','Hold 2 sec at top','3 x 15']] },
    ];
  } else {
    workouts = [
      { day: 'Full Body A', tip: 'Focus on the big 3 compound lifts today.', exercises: [['Barbell squat','Full depth, core braced','4 x 6–8'],['Bench press','Full ROM, drive feet down','4 x 6–8'],['Bent over row','45° torso, pull to chest','4 x 8–10'],['Dumbbell curl','Slow and controlled','3 x 10–12'],['Tricep pushdown','Elbows locked','3 x 12']] },
      { day: 'Full Body B', tip: 'Deadlift day. This is the most important session.', exercises: [['Deadlift','Drive through heels, neutral spine','4 x 5'],['Overhead press','No back arch','4 x 6–8'],['Lat pulldown','Full stretch at top','3 x 10–12'],['Leg press','Full depth','3 x 10–12'],['Calf raise','Pause at top','3 x 15–20']] },
      { day: 'Full Body C', tip: 'Volume day — moderate weight, higher reps.', exercises: [['Romanian deadlift','Hamstring stretch focus','3 x 8–10'],['Incline dumbbell press','Upper chest focus','3 x 10–12'],['Cable row','Squeeze shoulder blades','3 x 10–12'],['Lateral raise','Shoulder width builder','4 x 15'],['Hammer curl','Arm width','3 x 12'],['Leg curl','Full ROM','3 x 12']] },
    ];
  }
  const tabs = document.getElementById('workout-tabs');
  const content = document.getElementById('workout-content');
  tabs.innerHTML = '';
  content.innerHTML = '';
  workouts.forEach((w, i) => {
    tabs.innerHTML += `<div class="wd-tab ${i===0?'active':''}" onclick="showWorkout(${i},this)">${w.day}</div>`;
    let rows = w.exercises.map(e => `<tr><td><span class="ex-n">${e[0]}</span><span class="ex-hint">${e[1]}</span></td><td>${e[2]}</td></tr>`).join('');
    content.innerHTML += `<div class="workout-panel ${i===0?'active':''}" id="wp-${i}"><div class="day-tip">${w.tip}</div><table class="exercise-table"><thead><tr><th>Exercise</th><th>Sets x Reps</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  });
  document.getElementById('workout-sub').textContent = td + '-day training split · ' + (userData.level||'intermediate') + ' level';
}

function showWorkout(i, el) {
  document.querySelectorAll('.workout-panel').forEach((p,j) => p.classList.toggle('active', j===i));
  document.querySelectorAll('.wd-tab').forEach((t,j) => t.classList.toggle('active', j===i));
}

function showPanel(name, el) {
  document.querySelectorAll('.dash-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.sb-item').forEach(i => i.classList.remove('active'));
  document.getElementById('panel-' + name).classList.add('active');
  el.classList.add('active');
}

/* ===== CHAT ===== */
let chatHistory = [];

function initChat() {
  const chips = ['What should I eat pre-workout?', 'How much water should I drink?', 'When will I see results?', 'Can I train on rest days?'];
  document.getElementById('quick-chips').innerHTML = chips.map(c => `<div class="chip" onclick="chipSend('${c}')">${c}</div>`).join('');
  const m = userData.macros;
  const intro = `Hey ${userData.name}! I'm your FitForge AI coach. Your plan is set — ${m.kcal} kcal/day, ${m.protein}g protein, ${m.carbs}g carbs, ${m.fats}g fats. ${userData.traindays} training days per week. Ask me anything about your diet, workouts, recovery, or supplements.`;
  addMessage('bot', intro);
  chatHistory.push({ role: 'user', content: buildSystemContext() });
  chatHistory.push({ role: 'assistant', content: intro });
  document.getElementById('chat-input').addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  });
}

function buildSystemContext() {
  const m = userData.macros;
  return `You are FitForge AI, a friendly, direct fitness and nutrition coach. The user's profile: Name: ${userData.name}, Gender: ${userData.gender}, Age: ${userData.age}, Weight: ${userData.weight}kg, Height: ${userData.height}cm, Body fat: ${userData.bf}%, Goal: ${userData.goal}, Diet: ${userData.diet}, Allergies: ${userData.allergies||'none'}, Training days: ${userData.traindays}/week, Level: ${userData.level}. Daily macros: ${m.kcal} kcal, ${m.protein}g protein, ${m.carbs}g carbs, ${m.fats}g fats. Give concise, practical, personalised advice. Use metric units (grams, kg). Keep responses under 120 words unless a detailed explanation is truly needed. Be encouraging but honest.`;
}

function chipSend(text) { document.getElementById('chat-input').value = text; sendMessage(); }

function addMessage(role, text) {
  const c = document.getElementById('chat-messages');
  const initials = role === 'bot' ? 'FF' : (userData.name||'U').substring(0,2).toUpperCase();
  const div = document.createElement('div');
  div.className = `msg ${role}`;
  div.innerHTML = `<div class="msg-avatar">${initials}</div><div class="msg-bubble"><p>${text.replace(/\n/g,'</p><p>')}</p></div>`;
  c.appendChild(div);
  c.scrollTop = c.scrollHeight;
}

function addTyping() {
  const c = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = 'msg bot'; div.id = 'typing-msg';
  div.innerHTML = `<div class="msg-avatar">FF</div><div class="msg-bubble"><div class="typing-indicator"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div></div>`;
  c.appendChild(div); c.scrollTop = c.scrollHeight;
}

async function sendMessage() {
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  addMessage('user', text);
  chatHistory.push({ role: 'user', content: text });
  document.getElementById('chat-send').disabled = true;
  addTyping();
  try {
    const messages = [{ role: 'user', content: buildSystemContext() }, ...chatHistory.slice(1)];
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 1000, messages })
    });
    const data = await res.json();
    document.getElementById('typing-msg')?.remove();
    const reply = data.content?.[0]?.text || 'Sorry, I had trouble responding. Try again!';
    addMessage('bot', reply);
    chatHistory.push({ role: 'assistant', content: reply });
  } catch(e) {
    document.getElementById('typing-msg')?.remove();
    addMessage('bot', 'Network error — please check your connection and try again.');
  }
  document.getElementById('chat-send').disabled = false;
}
