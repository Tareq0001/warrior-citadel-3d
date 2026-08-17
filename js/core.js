// ========== NAVIGATION ==========
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const target = this.dataset.target;
        // Hide all sections
        document.querySelectorAll('.section-content').forEach(s => s.classList.remove('active'));
        // Deactivate all nav buttons
        document.querySelectorAll('.nav-btn').forEach(b => { b.classList.remove('bg-zinc-800/80','text-white','border','border-zinc-700/50'); b.classList.add('text-zinc-400'); });
        // Show target section
        const sec = document.getElementById(target);
        if(sec) { sec.classList.add('active'); }
        // Activate this button
        this.classList.add('bg-zinc-800/80','text-white','border','border-zinc-700/50');
        this.classList.remove('text-zinc-400');
        // Scroll main to top
        document.getElementById('main-content').scrollTo(0,0);
    });
});

// ========== QUOTES ==========
function refreshQuote() {
    // using allQuotes from data.js
    if(typeof allQuotes !== 'undefined' && allQuotes.length > 0) {
        const q = allQuotes[Math.floor(Math.random() * allQuotes.length)];
        const textEl = document.getElementById('daily-quote-text');
        const authorEl = document.getElementById('daily-quote-author');
        if(textEl) textEl.textContent = '"' + q.text + '"';
        if(authorEl) authorEl.textContent = '— ' + q.author;
    }
}
const btnRef = document.getElementById('refresh-quote');
if(btnRef) btnRef.addEventListener('click', refreshQuote);
refreshQuote();

// ========== STORAGE HELPERS ==========
function getJournal() { return JSON.parse(localStorage.getItem('qm_journal') || '[]'); }
function saveJournal(entries) { localStorage.setItem('qm_journal', JSON.stringify(entries)); }
function getVirtues() { return JSON.parse(localStorage.getItem('qm_virtues') || '[]'); }
function saveVirtuesData(data) { localStorage.setItem('qm_virtues', JSON.stringify(data)); }

function updateStats() {
    const j = document.getElementById('stat-journal'); if(j) j.textContent = getJournal().length;
    const v = document.getElementById('stat-virtue'); if(v) v.textContent = getVirtues().length;
}

// ========== JOURNAL ==========
function renderJournal() {
    const entries = getJournal();
    const container = document.getElementById('journal-entries');
    if(!container) return;
    if(entries.length === 0) { container.innerHTML = '<p class="text-zinc-600 text-center py-10">لم تكتب أي مذكرات بعد. ابدأ بالكتابة أعلاه.</p>'; return; }
    container.innerHTML = entries.map(e => `
        <div class="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <div class="flex justify-between items-center mb-3">
                <span class="text-brand-400 text-sm font-bold">${e.date}</span>
                <button onclick="deleteEntry('${e.id}')" class="text-zinc-600 hover:text-red-400 text-sm cursor-pointer">حذف</button>
            </div>
            <p class="text-zinc-300 whitespace-pre-wrap leading-relaxed">${e.content}</p>
        </div>
    `).join('');
}
function deleteEntry(id) {
    if(!confirm('حذف هذه المذكرة؟')) return;
    const entries = getJournal().filter(e => e.id !== id);
    saveJournal(entries); renderJournal(); updateStats();
}
const saveJournalBtn = document.getElementById('save-journal');
if(saveJournalBtn) {
    saveJournalBtn.addEventListener('click', () => {
        const input = document.getElementById('journal-input');
        const content = input.value.trim();
        if(!content) { alert('اكتب شيئاً أولاً.'); return; }
        const entries = getJournal();
        entries.unshift({ id: Date.now().toString(), date: new Date().toLocaleDateString('ar-SA', { weekday:'long', year:'numeric', month:'long', day:'numeric' }), content });
        saveJournal(entries); input.value = ''; renderJournal(); updateStats();
        // Add XP from app.js
        if(typeof addXP === 'function') {
            addXP(50);
            alert('تم حفظ التدوينة! +50 XP');
        }
    });
}
renderJournal();

// ========== VIRTUE TRACKER ==========
['wisdom','courage','justice','temperance'].forEach(v => {
    const slider = document.getElementById('slide-' + v);
    const val = document.getElementById('val-' + v);
    if(slider && val) { slider.addEventListener('input', () => val.textContent = slider.value); }
});
function renderVirtueHistory() {
    const data = getVirtues();
    const container = document.getElementById('virtue-history');
    if(!container) return;
    if(data.length === 0) { container.innerHTML = '<p class="text-zinc-600 text-center py-6">لم تقم بأي تقييم بعد.</p>'; return; }
    container.innerHTML = data.slice(-7).reverse().map(d => `
        <div class="bg-zinc-900 border border-zinc-800 rounded-lg p-4 flex items-center gap-4">
            <span class="text-zinc-500 text-sm w-28">${d.date}</span>
            <div class="flex gap-3 flex-1">
                <span class="text-brand-400 text-sm">حكمة: ${d.scores.wisdom}</span>
                <span class="text-blue-400 text-sm">شجاعة: ${d.scores.courage}</span>
                <span class="text-green-400 text-sm">عدل: ${d.scores.justice}</span>
                <span class="text-purple-400 text-sm">اعتدال: ${d.scores.temperance}</span>
            </div>
        </div>
    `).join('');
    
    // Also render chart if available
    if(typeof renderVirtuesChart === 'function') renderVirtuesChart();
}
const saveVirtuesBtn = document.getElementById('save-virtues');
if(saveVirtuesBtn) {
    saveVirtuesBtn.addEventListener('click', () => {
        const scores = {
            wisdom: document.getElementById('slide-wisdom').value,
            courage: document.getElementById('slide-courage').value,
            justice: document.getElementById('slide-justice').value,
            temperance: document.getElementById('slide-temperance').value,
        };
        const data = getVirtues();
        const today = new Date().toLocaleDateString('ar-SA', { year:'numeric', month:'short', day:'numeric' });
        const existing = data.findIndex(d => d.date === today);
        if(existing > -1) data[existing].scores = scores; else data.push({ date: today, scores });
        if(data.length > 30) data.shift();
        saveVirtuesData(data); renderVirtueHistory(); updateStats();
        if(typeof addXP === 'function' && existing === -1) {
            addXP(20);
            alert('تم حفظ التقييم. +20 XP');
        } else {
            alert('تم تحديث التقييم.');
        }
    });
}
renderVirtueHistory();

// ========== SIMULATOR ==========
const scenarios = [
    { context: "فقدت وظيفتك بشكل مفاجئ. استقرارك المالي مهدد وتشعر بالذل.", options: [
        { text: "أغضب بشدة وألعن الظروف وأشعر أنني ضحية ظلم العالم.", type: "bad", feedback: "الغضب لن يعيد الوظيفة. سيدمر سلامك وعقلك الذي تحتاجه الآن للبحث عن حل." },
        { text: "أتقبل الأمر ببرود تام وأنتظر المجهول دون فعل شيء.", type: "mid", feedback: "استسلام سلبي. الرواقية تدعو للفاعلية وليس البرود والتواكل." },
        { text: "أفصل قيمتي عن وظيفتي، وأحلل ما يمكنني فعله الآن وأركز 100% عليه.", type: "good", feedback: "رد رواقي مثالي (ثنائية السيطرة). قبلت ما لا تتحكم فيه ووجهت طاقتك لما تتحكم فيه." },
    ]},
    { context: "شخص قريب منك أساء إليك أمام الآخرين بطريقة مهينة وغير مبررة.", options: [
        { text: "أرد له الإهانة بأقسى منها لأحفظ كرامتي أمام الجميع.", type: "bad", feedback: "أفضل انتقام هو ألا تكون مثلهم. الرد بإهانة يجعلك تنزل لمستواه. — ماركوس أوريليوس" },
        { text: "أرد بحزم وأدب دون أن أسمح له باختراق سلامي الداخلي.", type: "good", feedback: "حكيم. حافظت على المسافة بين المثير والاستجابة التي تحدث عنها فرانكل." },
        { text: "أنسحب بصمت وأقضي أياماً أجتر الألم وأشعر بالدونية.", type: "mid", feedback: "الانسحاب ليس عيباً، لكن اجترار الألم هو العبودية الحقيقية." },
    ]},
    { context: "اكتشفت أن صديقاً مقرباً كان يتحدث عنك بالسوء من وراء ظهرك منذ أشهر.", options: [
        { text: "أقطع علاقتي به فوراً وأنشر أسراره انتقاماً.", type: "bad", feedback: "الانتقام يحولك إلى نسخة مما تكره. الرواقي لا يسمح لأفعال الآخرين بتشويه أخلاقه." },
        { text: "أواجهه بهدوء وأسأله عن دوافعه، ثم أقرر بناءً على رده.", type: "good", feedback: "ممتاز. المواجهة الهادئة المبنية على الحقائق هي الشجاعة الحقيقية، لا الانفعال." },
        { text: "أتجاهل الأمر وأتظاهر بأن شيئاً لم يحدث رغم ألمي.", type: "mid", feedback: "التجاهل هنا ليس صبراً بل هروب. المواجهة بحكمة أفضل من الكبت." },
    ]},
    { context: "تعرضت لأزمة صحية مفاجئة تهدد قدرتك على العمل والإنتاج.", options: [
        { text: "أنهار نفسياً وأشعر أن حياتي انتهت ولا جدوى من أي شيء.", type: "bad", feedback: "الأزمة الصحية خارج سيطرتك. لكن موقفك النفسي منها هو 100% تحت سيطرتك." },
        { text: "أتقبل الواقع الجديد وأبحث عن المعنى حتى في المرض والألم.", type: "good", feedback: "هذا جوهر العلاج بالمعنى. فرانكل أثبت أن الإنسان يتحمل أي ألم إذا وجد معنى." },
        { text: "أتجاهل المرض وأواصل العمل بنفس الوتيرة متجاهلاً جسدي.", type: "mid", feedback: "هذا ليس شجاعة بل تهور. الاعتدال (فضيلة رواقية) يعني رعاية جسدك كأداة لخدمة فضيلتك." },
    ]},
    { context: "تعرضت لخسارة مالية كبيرة بسبب قرار استثماري خاطئ.", options: [
        { text: "ألوم نفسي بقسوة وأعيش في ندم وكراهية ذاتية لأسابيع.", type: "bad", feedback: "جلد الذات المفرط مضاد للرواقية. الخطأ حدث (واقعية/Facticity)، الآن ركز على ما بعده (تعالي/Transcendence)." },
        { text: "أحلل الخطأ بتجرد لأتعلم منه، ثم أمضي قدماً بخطة جديدة.", type: "good", feedback: "مثالي. استخدمت الخطأ كدرس (Amor Fati) ووجهت طاقتك للمستقبل الذي تتحكم فيه." },
        { text: "أحمّل السوق والظروف مسؤولية خسارتي.", type: "mid", feedback: "إلقاء اللوم على الخارج هروب من المسؤولية. سارتر يقول: أنت مسؤول عن كل اختياراتك." },
    ]},
];
let simIdx = 0;
function renderSimulator() {
    const container = document.getElementById('sim-container');
    if(!container) return;
    const fbEl = document.getElementById('sim-feedback');
    if(fbEl) fbEl.classList.add('hidden');
    if(simIdx >= scenarios.length) {
        container.innerHTML = '<p class="text-zinc-400 text-xl text-center py-10">أكملت جميع السيناريوهات. عد للواقع وطبّق ما تعلمته.</p>';
        return;
    }
    const s = scenarios[simIdx];
    container.innerHTML = `
        <p class="text-2xl font-bold text-white mb-8 text-center leading-relaxed">${s.context}</p>
        <div class="space-y-3">
            ${s.options.map((o,i) => `<button onclick="answerSim(${i})" class="w-full text-right bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-zinc-300 hover:border-brand-500 hover:text-white transition-all cursor-pointer">${o.text}</button>`).join('')}
        </div>
    `;
}
function answerSim(i) {
    const opt = scenarios[simIdx].options[i];
    const container = document.getElementById('sim-container');
    container.innerHTML = '';
    const fbEl = document.getElementById('sim-feedback');
    fbEl.classList.remove('hidden');
    const title = document.getElementById('sim-fb-title');
    const text = document.getElementById('sim-fb-text');
    text.textContent = opt.feedback;
    if(opt.type === 'good') { 
        title.textContent = '✓ استجابة حكيمة'; 
        title.className = 'text-2xl font-bold mb-3 text-green-400'; 
        fbEl.className = 'mt-6 p-6 rounded-xl border border-green-900 bg-green-950/30 text-center'; 
        if(typeof addXP === 'function') addXP(30);
    }
    else if(opt.type === 'bad') { 
        title.textContent = '✗ استجابة مدمرة'; 
        title.className = 'text-2xl font-bold mb-3 text-red-400'; 
        fbEl.className = 'mt-6 p-6 rounded-xl border border-red-900 bg-red-950/30 text-center'; 
    }
    else { 
        title.textContent = '— استجابة سلبية'; 
        title.className = 'text-2xl font-bold mb-3 text-zinc-400'; 
        fbEl.className = 'mt-6 p-6 rounded-xl border border-zinc-700 bg-zinc-800/30 text-center'; 
    }
}
const nextSimBtn = document.getElementById('next-sim');
if(nextSimBtn) nextSimBtn.addEventListener('click', () => { simIdx++; renderSimulator(); });

// ========== QUIZ ==========
const quizData = [
    { q: "ما هو التحدي الأساسي الذي يرهقك حالياً؟", opts: [
        { text: "القلق المستمر من المستقبل وآراء الآخرين.", type: "stoic" },
        { text: "فقدان الشغف وغياب المعنى.", type: "existential" },
        { text: "الشعور بالضعف والرغبة في الاستسلام.", type: "nietzsche" },
        { text: "صعوبة الالتزام بمبادئي أمام الإغراءات.", type: "kant" },
    ]},
    { q: "كيف تتعامل عادةً مع الألم أو الفشل؟", opts: [
        { text: "أحاول الهروب والبحث عن المسكنات.", type: "nietzsche" },
        { text: "أغضب وألوم الظروف والآخرين.", type: "stoic" },
        { text: "أشعر باليأس وكأن كل شيء عبث.", type: "existential" },
        { text: "أتنازل عن مبادئي لتجنب المعاناة.", type: "kant" },
    ]},
    { q: "ما هي الغاية التي تتمنى الوصول إليها بشدة؟", opts: [
        { text: "السلام الداخلي والصلابة والهدوء وسط العواصف.", type: "stoic" },
        { text: "العثور على قضية تبرر لي تحمل مشاق الحياة.", type: "existential" },
        { text: "القوة وتجاوز نسختي الحالية وتحطيم العقبات.", type: "nietzsche" },
        { text: "الاستقامة والانضباط الذاتي مهما كلف الأمر.", type: "kant" },
    ]},
    { q: "ما هو أكبر مخاوفك في الحياة؟", opts: [
        { text: "أن أضيع وقتي في أشياء لا تستحق.", type: "stoic" },
        { text: "أن أموت دون أن أترك أثراً ذا معنى.", type: "existential" },
        { text: "أن أبقى ضعيفاً ولا أصل لإمكانياتي الحقيقية.", type: "nietzsche" },
        { text: "أن أخون مبادئي تحت ضغط المجتمع.", type: "kant" },
    ]},
    { q: "ما أكثر جملة تلامسك من هذه الجمل؟", opts: [
        { text: "\"ما يعيق العمل يصبح هو العمل.\"", type: "stoic" },
        { text: "\"من يمتلك لماذا يمكنه تحمل أي كيف.\"", type: "existential" },
        { text: "\"ما لا يقتلني يجعلني أقوى.\"", type: "nietzsche" },
        { text: "\"افعل الصواب حتى لو سقطت السماء.\"", type: "kant" },
    ]},
];
const philResults = {
    stoic: { name: "الرواقية", desc: "أنت تبحث عن الصلابة العقلية والسلام الداخلي. ركز على فلسفة ماركوس أوريليوس وإبكتيتوس. ابدأ بقراءة كتاب «التأملات»." },
    existential: { name: "الوجودية / العلاج بالمعنى", desc: "أنت تمر بأزمة فقدان شغف ومعنى. ابحث عن المعنى من قلب معاناتك. ابدأ بقراءة «بحث الإنسان عن المعنى» لفيكتور فرانكل." },
    nietzsche: { name: "فلسفة نيتشه (إرادة القوة)", desc: "أنت تحتاج لتفجير طاقتك في الإنجاز وتجاوز الذات. ابدأ بقراءة «هكذا تكلم زرادشت» و«لا يمكن أن تؤذيني» لغوغينز." },
    kant: { name: "الكانطية (أخلاقيات الواجب)", desc: "أنت تحتاج لصرامة الواجب والانضباط. افعل الصواب لأنه صواب. ابدأ بقراءة «الشجاعة لتكون غير محبوب»." },
};
let quizIdx = 0, quizScores = { stoic:0, existential:0, nietzsche:0, kant:0 };
function renderQuiz() {
    const container = document.getElementById('quiz-container');
    if(!container) return;
    if(quizIdx >= quizData.length) { showQuizResult(); return; }
    const q = quizData[quizIdx];
    container.innerHTML = `
        <p class="text-xl font-bold text-white mb-6">${quizIdx+1}/${quizData.length}: ${q.q}</p>
        <div class="space-y-3">
            ${q.opts.map((o,i) => `<button onclick="answerQuiz(${i})" class="w-full text-right bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-zinc-300 hover:border-brand-500 hover:text-white transition-all cursor-pointer">${o.text}</button>`).join('')}
        </div>
    `;
}
function answerQuiz(i) {
    quizScores[quizData[quizIdx].opts[i].type]++;
    quizIdx++;
    renderQuiz();
}
function showQuizResult() {
    let best = 'stoic', max = 0;
    for(const [k,v] of Object.entries(quizScores)) { if(v > max) { max = v; best = k; } }
    const r = philResults[best];
    const container = document.getElementById('quiz-container');
    container.innerHTML = `
        <div class="text-center">
            <p class="text-zinc-500 mb-2">الفلسفة الأنسب لك الآن هي:</p>
            <h3 class="text-3xl font-bold text-brand-400 mb-4">${r.name}</h3>
            <p class="text-zinc-300 text-lg leading-relaxed mb-8">${r.desc}</p>
            <button onclick="quizIdx=0; quizScores={stoic:0,existential:0,nietzsche:0,kant:0}; renderQuiz();" class="bg-zinc-800 hover:bg-zinc-700 text-white px-6 py-3 rounded-lg font-bold cursor-pointer">إعادة الاختبار</button>
        </div>
    `;
}

// ========== INIT ==========
updateStats();
renderSimulator();
renderQuiz();
