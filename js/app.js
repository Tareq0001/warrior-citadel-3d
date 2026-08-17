// Master Application Logic for "قلعة المحارب"

// ==================== 1. GAMIFICATION & STATE ====================
const RANKS = [
    { name: "متدرب الميثاق (Initiate)", minXp: 0, level: 1, color: "text-zinc-400", bg: "bg-zinc-800" },
    { name: "حارس الرواقية (Stoic Guard)", minXp: 150, level: 2, color: "text-emerald-400", bg: "bg-emerald-950" },
    { name: "ساموراي الإرادة (Ronin of Will)", minXp: 400, level: 3, color: "text-blue-400", bg: "bg-blue-950" },
    { name: "محارب الميدان (Warrior Veteran)", minXp: 800, level: 4, color: "text-purple-400", bg: "bg-purple-950" },
    { name: "إمبراطور الذات (Self Sovereign)", minXp: 1500, level: 5, color: "text-amber-400", bg: "bg-amber-950" },
    { name: "الإنسان الأعلى (Übermensch)", minXp: 2500, level: 6, color: "text-red-500", bg: "bg-red-950" }
];

class AppState {
    constructor() {
        this.xp = parseInt(localStorage.getItem('qm_xp') || '0');
        this.journal = JSON.parse(localStorage.getItem('qm_journal') || '[]');
        this.virtues = JSON.parse(localStorage.getItem('qm_virtues') || '[]');
        this.streak = parseInt(localStorage.getItem('qm_streak') || '1');
        this.completedChallenges = JSON.parse(localStorage.getItem('qm_completed_challenges') || '[]');
    }

    addXP(amount, reason = "") {
        this.xp += amount;
        localStorage.setItem('qm_xp', this.xp);
        this.updateGamificationUI();
        window.soundEngine.playSuccess();
        if (reason) {
            this.showNotification(`+${amount} XP: ${reason}`, 'success');
        }
    }

    getRank() {
        let current = RANKS[0];
        let next = RANKS[1];
        for (let i = 0; i < RANKS.length; i++) {
            if (this.xp >= RANKS[i].minXp) {
                current = RANKS[i];
                next = RANKS[i + 1] || null;
            }
        }
        return { current, next };
    }

    updateGamificationUI() {
        const { current, next } = this.getRank();
        
        document.querySelectorAll('.user-xp-display').forEach(el => el.textContent = `${this.xp} XP`);
        document.querySelectorAll('.user-rank-display').forEach(el => {
            el.textContent = current.name;
            el.className = `user-rank-display font-bold ${current.color}`;
        });

        // XP Progress bar
        const progressBar = document.getElementById('xp-progress-bar');
        const nextXpText = document.getElementById('next-rank-xp');
        if (progressBar && next) {
            const range = next.minXp - current.minXp;
            const progress = ((this.xp - current.minXp) / range) * 100;
            progressBar.style.width = `${Math.min(100, Math.max(5, progress))}%`;
            if (nextXpText) nextXpText.textContent = `متبقي ${next.minXp - this.xp} XP للرتبة التالية`;
        } else if (progressBar) {
            progressBar.style.width = '100%';
            if (nextXpText) nextXpText.textContent = 'بلغت القمة (Übermensch)';
        }

        // Stats
        const statJournal = document.getElementById('stat-journal');
        if (statJournal) statJournal.textContent = this.journal.length;
        const statVirtues = document.getElementById('stat-virtues');
        if (statVirtues) statVirtues.textContent = this.virtues.length;
    }

    showNotification(msg, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `fixed bottom-6 left-6 z-50 px-6 py-3.5 rounded-xl border shadow-2xl backdrop-blur-xl flex items-center gap-3 transition-all duration-300 transform translate-y-10 opacity-0 ${
            type === 'success' ? 'bg-amber-950/80 border-amber-500/50 text-amber-300' : 'bg-zinc-900/90 border-zinc-700 text-white'
        }`;
        toast.innerHTML = `<span>✨</span> <span class="font-bold text-sm">${msg}</span>`;
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.classList.remove('translate-y-10', 'opacity-0');
        }, 50);
        setTimeout(() => {
            toast.classList.add('translate-y-10', 'opacity-0');
            setTimeout(() => toast.remove(), 300);
        }, 3500);
    }
}

window.appState = new AppState();

// ==================== 2. NAVIGATION CONTROLLER ====================
function initNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.section-view');
    const mainScroll = document.getElementById('main-viewport');

    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            window.soundEngine.playClick();
            const targetId = btn.dataset.target;
            
            navButtons.forEach(b => {
                b.classList.remove('active', 'bg-amber-500/10', 'border-amber-500/30', 'text-white');
                b.classList.add('text-zinc-400');
            });
            btn.classList.add('active', 'bg-amber-500/10', 'border-amber-500/30', 'text-white');
            btn.classList.remove('text-zinc-400');

            sections.forEach(sec => {
                sec.classList.remove('active');
            });

            const targetSec = document.getElementById(targetId);
            if (targetSec) {
                targetSec.classList.add('active');
                if (mainScroll) mainScroll.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    });
}

// ==================== 3. HOME & QUOTES & DAILY CHALLENGE ====================
let currentQuote = null;

function renderQuote() {
    if (!quotesDB || quotesDB.length === 0) return;
    currentQuote = quotesDB[Math.floor(Math.random() * quotesDB.length)];
    const textEl = document.getElementById('hero-quote-text');
    const authorEl = document.getElementById('hero-quote-author');
    const bookEl = document.getElementById('hero-quote-book');
    if (textEl) textEl.textContent = `« ${currentQuote.text} »`;
    if (authorEl) authorEl.textContent = currentQuote.author;
    if (bookEl) bookEl.textContent = currentQuote.book ? `— من كتاب «${currentQuote.book}»` : '';
}

function initDailyChallenge() {
    const today = new Date().toISOString().slice(0, 10);
    let savedChallenge = JSON.parse(localStorage.getItem('qm_today_challenge') || '{}');
    
    if (savedChallenge.date !== today) {
        const randomC = dailyChallenges[Math.floor(Math.random() * dailyChallenges.length)];
        savedChallenge = { date: today, challenge: randomC, completed: false };
        localStorage.setItem('qm_today_challenge', JSON.stringify(savedChallenge));
    }

    const titleEl = document.getElementById('daily-challenge-title');
    const descEl = document.getElementById('daily-challenge-desc');
    const xpEl = document.getElementById('daily-challenge-xp');
    const btnEl = document.getElementById('daily-challenge-btn');

    if (titleEl && savedChallenge.challenge) {
        titleEl.textContent = savedChallenge.challenge.title;
        descEl.textContent = savedChallenge.challenge.desc;
        xpEl.textContent = `+${savedChallenge.challenge.xp} XP`;

        if (savedChallenge.completed) {
            btnEl.textContent = "✓ تم إنجاز ميثاق اليوم";
            btnEl.disabled = true;
            btnEl.className = "px-6 py-2.5 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 text-sm font-bold opacity-80 cursor-not-allowed";
        } else {
            btnEl.onclick = () => {
                savedChallenge.completed = true;
                localStorage.setItem('qm_today_challenge', JSON.stringify(savedChallenge));
                window.appState.addXP(savedChallenge.challenge.xp, `إنجاز تحدي: ${savedChallenge.challenge.title}`);
                initDailyChallenge();
            };
        }
    }
}

// ==================== 4. PHILOSOPHIES RENDERING ====================
function renderPhilosophies() {
    const container = document.getElementById('philosophies-container');
    if (!container) return;

    container.innerHTML = philosophiesData.map(p => `
        <div class="glass-card rounded-2xl p-8 border border-white/5 relative overflow-hidden group">
            <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div class="flex items-center gap-4">
                    <div class="w-14 h-14 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-3xl">
                        ${p.icon}
                    </div>
                    <div>
                        <span class="text-xs px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold">${p.badge}</span>
                        <h3 class="text-2xl font-bold text-white mt-1">${p.title}</h3>
                    </div>
                </div>
                <span class="text-zinc-500 text-sm font-medium">${p.subtitle}</span>
            </div>

            <p class="text-zinc-300 text-lg leading-relaxed mb-6 font-light">${p.summary}</p>

            <div class="space-y-4 mb-8 text-zinc-400 leading-relaxed text-sm">
                ${p.paragraphs.map(para => `<p>${para}</p>`).join('')}
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                ${p.pillars.map(pill => `
                    <div class="p-4 rounded-xl bg-black/40 border border-white/5">
                        <h4 class="font-bold text-amber-400 text-sm mb-1">⚡ ${pill.name}</h4>
                        <p class="text-zinc-400 text-xs leading-relaxed">${pill.desc}</p>
                    </div>
                `).join('')}
            </div>

            <div class="p-5 rounded-xl bg-gradient-to-r from-amber-500/5 via-transparent to-transparent border-r-4 border-amber-500">
                <p class="text-zinc-300 font-serif-quote text-base italic leading-relaxed mb-2">« ${p.quotes[0].text} »</p>
                <p class="text-amber-500 text-xs font-bold">— ${p.quotes[0].author}</p>
            </div>
        </div>
    `).join('');
}

// ==================== 5. REJECTION CODEX ====================
function renderRejections() {
    const container = document.getElementById('rejection-container');
    if (!container) return;

    container.innerHTML = rejectionsData.map(r => `
        <div class="glass-card rounded-2xl p-8 border border-red-500/20 relative overflow-hidden">
            <div class="flex items-center gap-4 mb-4">
                <span class="text-3xl">${r.icon}</span>
                <div>
                    <span class="text-xs px-2.5 py-0.5 rounded bg-red-950/80 text-red-400 border border-red-500/30 font-bold">${r.verdict}</span>
                    <h3 class="text-xl font-bold text-white mt-1">${r.title}</h3>
                </div>
            </div>
            <p class="text-zinc-500 text-sm mb-4">${r.subtitle}</p>
            <p class="text-zinc-300 text-sm leading-relaxed">${r.argument}</p>
        </div>
    `).join('');
}

// ==================== 6. PHILOSOPHERS ENCYCLOPEDIA ====================
function renderPhilosophers() {
    const container = document.getElementById('philosophers-container');
    if (!container) return;

    container.innerHTML = philosophersData.map(p => `
        <div class="glass-card rounded-2xl overflow-hidden border border-white/5 flex flex-col h-full">
            <div class="relative h-48 w-full overflow-hidden">
                <img src="${p.image}" alt="${p.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-60">
                <div class="absolute inset-0 bg-gradient-to-t from-[#0e1117] via-[#0e1117]/60 to-transparent"></div>
                <div class="absolute bottom-4 right-4 left-4">
                    <span class="text-xs text-amber-400 font-mono">${p.lifespan}</span>
                    <h3 class="text-xl font-bold text-white">${p.name}</h3>
                    <p class="text-zinc-400 text-xs">${p.title}</p>
                </div>
            </div>
            <div class="p-6 flex-1 flex flex-col justify-between">
                <p class="text-zinc-300 text-xs leading-relaxed mb-6 font-light">${p.bio}</p>
                <div class="space-y-4">
                    <div class="p-3.5 rounded-lg bg-black/40 border border-white/5">
                        <p class="text-zinc-300 font-serif-quote text-xs italic leading-relaxed mb-1">« ${p.masterQuote} »</p>
                    </div>
                    <div class="text-xs text-amber-400/90 font-medium">
                        <span class="font-bold text-amber-400">الدرس الخالد:</span> ${p.takeaway}
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// ==================== 7. DOJO & BREATHING COACH & POMODORO ====================
let breathTimer = null;
function initBreathingCoach() {
    const startBtn = document.getElementById('breath-start-btn');
    const circle = document.getElementById('breath-circle');
    const text = document.getElementById('breath-text');
    const subText = document.getElementById('breath-subtext');
    if (!startBtn || !circle) return;

    let isRunning = false;

    startBtn.onclick = () => {
        window.soundEngine.playClick();
        if (isRunning) {
            clearInterval(breathTimer);
            isRunning = false;
            circle.style.transform = 'scale(1)';
            text.textContent = 'مستعد؟';
            subText.textContent = 'اضغط للبدء';
            startBtn.textContent = 'بدء جلسة التنفس (4-7-8)';
            startBtn.classList.remove('bg-red-600');
            startBtn.classList.add('bg-amber-600');
            return;
        }

        isRunning = true;
        startBtn.textContent = 'إيقاف التمرين';
        startBtn.classList.remove('bg-amber-600');
        startBtn.classList.add('bg-red-600');
        
        let cycle = 0;
        const runCycle = () => {
            // Inhale (4s)
            circle.style.transition = 'all 4s cubic-bezier(0.4, 0, 0.2, 1)';
            circle.style.transform = 'scale(1.55)';
            circle.style.boxShadow = '0 0 50px rgba(245, 158, 11, 0.4)';
            text.textContent = 'شهيق عميق...';
            subText.textContent = '4 ثوانٍ عبر الأنف';

            setTimeout(() => {
                if (!isRunning) return;
                // Hold (7s)
                circle.style.transition = 'none';
                text.textContent = 'احبس النفس...';
                subText.textContent = '7 ثوانٍ بثبات وهدوء';

                setTimeout(() => {
                    if (!isRunning) return;
                    // Exhale (8s)
                    circle.style.transition = 'all 8s cubic-bezier(0.4, 0, 0.2, 1)';
                    circle.style.transform = 'scale(1)';
                    circle.style.boxShadow = '0 0 15px rgba(245, 158, 11, 0.1)';
                    text.textContent = 'زفير بطيء ومستمر...';
                    subText.textContent = '8 ثوانٍ عبر الفم لتفريغ التوتر';

                    setTimeout(() => {
                        if (!isRunning) return;
                        cycle++;
                        if (cycle >= 4) {
                            isRunning = false;
                            text.textContent = 'جلسة مكتملة!';
                            subText.textContent = 'استعدت هدوءك الرواقي';
                            startBtn.textContent = 'بدء جلسة جديدة';
                            startBtn.className = 'px-8 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold transition-all';
                            window.appState.addXP(40, 'إتمام تمرين التنفس الرواقي');
                        } else {
                            runCycle();
                        }
                    }, 8000);
                }, 7000);
            }, 4000);
        };

        runCycle();
    };
}

function renderDojoExercises() {
    const container = document.getElementById('dojo-exercises-container');
    if (!container) return;

    container.innerHTML = dojoExercises.map(ex => `
        <div class="glass-card rounded-2xl p-6 border border-white/5">
            <div class="flex items-center justify-between mb-4">
                <span class="text-xs px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 font-bold border border-amber-500/20">${ex.tag}</span>
                <span class="text-zinc-500 text-xs">⏳ ${ex.duration}</span>
            </div>
            <h3 class="text-xl font-bold text-white mb-2">${ex.title}</h3>
            <p class="text-zinc-400 text-sm leading-relaxed mb-6">${ex.desc}</p>
            <div class="space-y-2.5 border-t border-white/5 pt-4">
                ${ex.steps.map((step, idx) => `
                    <div class="flex items-start gap-3 text-xs text-zinc-300 leading-relaxed">
                        <span class="w-5 h-5 rounded-full bg-zinc-800 text-amber-400 flex items-center justify-center font-bold flex-shrink-0 mt-0.5">${idx + 1}</span>
                        <span>${step}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}

// ==================== 8. SCENARIOS SIMULATOR ====================
let simIndex = 0;

function renderSimulator() {
    const container = document.getElementById('simulator-box');
    const feedbackBox = document.getElementById('simulator-feedback');
    if (!container) return;

    if (simIndex >= scenariosDB.length) {
        container.innerHTML = `
            <div class="text-center py-12">
                <span class="text-5xl block mb-4">🏆</span>
                <h3 class="text-2xl font-bold text-white mb-2">أكملت جميع تدريبات المحاكي بنجاح!</h3>
                <p class="text-zinc-400 text-sm max-w-md mx-auto mb-6">لقد اختبرت قراراتك في أصعب الظروف الواقعية؛ الميدان الحقيقي ينتظرك خارج الشاشة.</p>
                <button onclick="simIndex=0; renderSimulator();" class="px-6 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition-all">إعادة خوض التدريبات</button>
            </div>
        `;
        if (feedbackBox) feedbackBox.classList.add('hidden');
        return;
    }

    const current = scenariosDB[simIndex];
    if (feedbackBox) feedbackBox.classList.add('hidden');

    container.innerHTML = `
        <div class="flex items-center justify-between mb-4">
            <span class="text-xs px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 font-mono">سيناريو ${simIndex + 1} من ${scenariosDB.length}</span>
            <h4 class="text-lg font-bold text-white">${current.title}</h4>
        </div>
        <p class="text-zinc-300 text-sm leading-relaxed mb-8 bg-black/40 p-5 rounded-xl border border-white/5">${current.context}</p>
        <div class="space-y-3">
            ${current.options.map((opt, idx) => `
                <button onclick="handleSimChoice(${idx})" class="w-full text-right p-4 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-white/5 hover:border-amber-500/40 text-zinc-300 hover:text-white text-sm transition-all flex items-center justify-between group">
                    <span>${opt.text}</span>
                    <span class="text-zinc-600 group-hover:text-amber-400 mr-3">←</span>
                </button>
            `).join('')}
        </div>
    `;
}

function handleSimChoice(choiceIdx) {
    const scenario = scenariosDB[simIndex];
    const choice = scenario.options[choiceIdx];
    const feedbackBox = document.getElementById('simulator-feedback');
    const fbTitle = document.getElementById('sim-fb-title');
    const fbText = document.getElementById('sim-fb-text');
    const fbXp = document.getElementById('sim-fb-xp');

    if (!feedbackBox) return;

    if (choice.type === 'good') {
        fbTitle.textContent = "✓ قرار حكيم وصلب";
        fbTitle.className = "text-xl font-bold mb-2 text-emerald-400";
        feedbackBox.className = "mt-6 p-6 rounded-2xl border border-emerald-500/30 bg-emerald-950/30 text-center";
        window.appState.addXP(choice.xp, "استجابة رواقية محاربة في المحاكي");
    } else if (choice.type === 'bad') {
        fbTitle.textContent = "✗ استجابة هشّة ومدمرة";
        fbTitle.className = "text-xl font-bold mb-2 text-red-400";
        feedbackBox.className = "mt-6 p-6 rounded-2xl border border-red-500/30 bg-red-950/30 text-center";
        window.soundEngine.playClick();
    } else {
        fbTitle.textContent = "— استجابة سلبية مترددة";
        fbTitle.className = "text-xl font-bold mb-2 text-zinc-400";
        feedbackBox.className = "mt-6 p-6 rounded-2xl border border-zinc-700 bg-zinc-900/60 text-center";
    }

    fbText.textContent = choice.feedback;
    fbXp.textContent = choice.xp > 0 ? `+${choice.xp} XP` : '';
    feedbackBox.classList.remove('hidden');

    const nextBtn = document.getElementById('sim-next-btn');
    if (nextBtn) {
        nextBtn.onclick = () => {
            simIndex++;
            renderSimulator();
        };
    }
}

// ==================== 9. LIBRARY ====================
function renderBooks(filterText = "") {
    const container = document.getElementById('library-container');
    if (!container) return;

    const filtered = booksDB.filter(b => 
        b.title.includes(filterText) || b.author.includes(filterText) || b.category.includes(filterText)
    );

    if (filtered.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center py-12 text-zinc-500">لا توجد كتب تطابق بحثك.</div>`;
        return;
    }

    container.innerHTML = filtered.map(b => `
        <div class="glass-card rounded-2xl p-6 border border-white/5 flex flex-col justify-between">
            <div>
                <div class="flex items-center justify-between mb-3">
                    <span class="text-xs px-2.5 py-0.5 rounded ${
                        b.diff.includes('سهل') ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30' :
                        b.diff.includes('متوسط') ? 'bg-amber-950 text-amber-400 border border-amber-500/30' :
                        'bg-red-950 text-red-400 border border-red-500/30'
                    } font-bold">${b.diff}</span>
                    <span class="text-xs text-zinc-500">${b.category}</span>
                </div>
                <h3 class="text-lg font-bold text-white mb-1">${b.title}</h3>
                <p class="text-amber-500/90 text-xs mb-3 font-medium">${b.author}</p>
                <p class="text-zinc-400 text-xs leading-relaxed mb-4">${b.desc}</p>
            </div>
            <div class="border-t border-white/5 pt-4 mt-2">
                <p class="text-[11px] font-bold text-zinc-300 mb-2">أهم الدروس المستفادة:</p>
                <ul class="space-y-1 text-[11px] text-zinc-400">
                    ${b.takeaways.map(t => `<li class="flex items-start gap-1.5"><span class="text-amber-400">•</span><span>${t}</span></li>`).join('')}
                </ul>
            </div>
        </div>
    `).join('');
}

// ==================== 10. JOURNAL ====================
function renderJournalEntries() {
    const container = document.getElementById('journal-entries-list');
    if (!container) return;

    if (window.appState.journal.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 text-zinc-600">
                <span class="text-4xl block mb-2">✍️</span>
                <p class="text-sm">لم تكتب أي تأملات حتى الآن. ابدأ بكتابة مراجعتك الذاتية اليومية أعلاه.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = window.appState.journal.map(entry => `
        <div class="glass-card rounded-xl p-6 border border-white/5 relative group">
            <div class="flex items-center justify-between mb-3">
                <span class="text-xs text-amber-400 font-mono">${entry.date}</span>
                <button onclick="deleteJournalEntry('${entry.id}')" class="text-zinc-600 hover:text-red-400 text-xs transition-colors">حذف 🗑️</button>
            </div>
            <p class="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap font-light">${entry.content}</p>
        </div>
    `).join('');
}

function saveJournalEntry() {
    const textarea = document.getElementById('journal-textarea');
    if (!textarea) return;
    const text = textarea.value.trim();
    if (!text) {
        alert('يرجى كتابة تأملاتك قبل الحفظ.');
        return;
    }

    const newEntry = {
        id: Date.now().toString(),
        date: new Date().toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
        content: text
    };

    window.appState.journal.unshift(newEntry);
    localStorage.setItem('qm_journal', JSON.stringify(window.appState.journal));
    textarea.value = '';
    renderJournalEntries();
    window.appState.addXP(50, 'تسجيل مراجعة يومية في اليوميات');
}

function deleteJournalEntry(id) {
    if (!confirm('هل أنت متأكد من حذف هذه المذكرة؟')) return;
    window.appState.journal = window.appState.journal.filter(e => e.id !== id);
    localStorage.setItem('qm_journal', JSON.stringify(window.appState.journal));
    renderJournalEntries();
    window.appState.updateGamificationUI();
}

// ==================== 11. VIRTUES TRACKER & SVG RADAR ====================
function initVirtuesTracker() {
    const sliders = ['wisdom', 'courage', 'justice', 'temperance'];
    sliders.forEach(s => {
        const slider = document.getElementById(`slider-${s}`);
        const valText = document.getElementById(`val-${s}`);
        if (slider && valText) {
            slider.oninput = () => valText.textContent = slider.value;
        }
    });

    const saveBtn = document.getElementById('save-virtues-btn');
    if (saveBtn) {
        saveBtn.onclick = () => {
            const entry = {
                date: new Date().toISOString().slice(0, 10),
                wisdom: parseInt(document.getElementById('slider-wisdom').value),
                courage: parseInt(document.getElementById('slider-courage').value),
                justice: parseInt(document.getElementById('slider-justice').value),
                temperance: parseInt(document.getElementById('slider-temperance').value)
            };

            const existingIdx = window.appState.virtues.findIndex(v => v.date === entry.date);
            if (existingIdx >= 0) {
                window.appState.virtues[existingIdx] = entry;
            } else {
                window.appState.virtues.push(entry);
                window.appState.addXP(30, 'حفظ تقييم الفضائل اليومي');
            }

            localStorage.setItem('qm_virtues', JSON.stringify(window.appState.virtues));
            renderVirtuesRadar();
            window.appState.updateGamificationUI();
            window.appState.showNotification("تم حفظ تقييم الفضائل بنجاح", "success");
        };
    }

    renderVirtuesRadar();
}

function renderVirtuesRadar() {
    const container = document.getElementById('virtues-radar-container');
    if (!container) return;

    const latest = window.appState.virtues[window.appState.virtues.length - 1] || {
        wisdom: 75, courage: 60, justice: 70, temperance: 65
    };

    container.innerHTML = `
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div class="p-4 rounded-xl bg-black/40 border border-white/5 text-center">
                <span class="text-xs text-zinc-500 block mb-1">الحكمة</span>
                <span class="text-2xl font-bold text-amber-400 font-mono">${latest.wisdom}%</span>
            </div>
            <div class="p-4 rounded-xl bg-black/40 border border-white/5 text-center">
                <span class="text-xs text-zinc-500 block mb-1">الشجاعة</span>
                <span class="text-2xl font-bold text-red-400 font-mono">${latest.courage}%</span>
            </div>
            <div class="p-4 rounded-xl bg-black/40 border border-white/5 text-center">
                <span class="text-xs text-zinc-500 block mb-1">العدل</span>
                <span class="text-2xl font-bold text-emerald-400 font-mono">${latest.justice}%</span>
            </div>
            <div class="p-4 rounded-xl bg-black/40 border border-white/5 text-center">
                <span class="text-xs text-zinc-500 block mb-1">الاعتدال</span>
                <span class="text-2xl font-bold text-purple-400 font-mono">${latest.temperance}%</span>
            </div>
        </div>
    `;
}

// ==================== 12. DIAGNOSTIC QUIZ ====================
let quizIndex = 0;
let quizScores = { stoic: 0, nietzsche: 0, existential: 0, kant: 0 };

function renderQuiz() {
    const container = document.getElementById('quiz-box');
    if (!container) return;

    if (quizIndex >= quizDB.length) {
        showQuizResult();
        return;
    }

    const q = quizDB[quizIndex];
    container.innerHTML = `
        <div class="flex items-center justify-between mb-4">
            <span class="text-xs px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 font-mono">سؤال ${quizIndex + 1} من ${quizDB.length}</span>
            <span class="text-xs text-zinc-500">اختر الاستجابة الأقرب لعقلك</span>
        </div>
        <h3 class="text-xl font-bold text-white mb-8 leading-relaxed">${q.q}</h3>
        <div class="space-y-3">
            ${q.options.map((opt, idx) => `
                <button onclick="handleQuizAnswer('${opt.type}')" class="w-full text-right p-4 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-white/5 hover:border-amber-500/40 text-zinc-300 hover:text-white text-sm transition-all leading-relaxed">
                    ${opt.text}
                </button>
            `).join('')}
        </div>
    `;
}

function handleQuizAnswer(type) {
    window.soundEngine.playClick();
    quizScores[type] = (quizScores[type] || 0) + 1;
    quizIndex++;
    renderQuiz();
}

function showQuizResult() {
    let topType = 'stoic';
    let max = 0;
    for (const [k, v] of Object.entries(quizScores)) {
        if (v > max) { max = v; topType = k; }
    }

    const results = {
        stoic: {
            title: "المحارب الرواقي (The Stoic Sovereign)",
            icon: "🛡️",
            desc: "أنت تبحث عن السيادة التامة على عقلك والسلام الداخلي الراسخ وسط اضطراب العالم. تدرك أن ما لا تتحكم به لا يستحق أن يسلبك قطرة من هدوئك.",
            book: "«التأملات» لماركوس أوريليوس و«المختصر» لإبكتيتوس."
        },
        nietzsche: {
            title: "المتمرد النيتشوي (The Overman / Übermensch)",
            icon: "⚡",
            desc: "أنت ترفض الخنوع وأخلاق الضعفاء، وتبحث عن تفجير طاقتك الكامنة وصناعة قيمك الخاصة. تعشق المعاناة لأنك تعرف أنها المطرقة التي تصنع العظماء.",
            book: "«هكذا تكلم زرادشت» لنيتشه و«لا يمكن أن تؤذيني» لديفيد غوغينز."
        },
        existential: {
            title: "الباحث الوجودي (The Authentic Rebel)",
            icon: "🔥",
            desc: "أنت تواجه عبثية العالم بشجاعة، وترفض الأعذار الجاهزة. تدرك أنك المسؤول الوحيد عن خلق المعنى في حياتك من خلال اختياراتك وأفعالك الصادقة.",
            book: "«بحث الإنسان عن المعنى» لفيكتور فرانكل و«أسطورة سيزيف» لألبير كامو."
        },
        kant: {
            title: "حارس الواجب الصارم (The Kantian Sentinel)",
            icon: "⚖️",
            desc: "أنت تؤمن بالأخلاق الصارمة والانضباط القاطع. تفعل الصواب لأنه صواب دون انتظار مكافأة أو مساومة، وتعتبر الكرامة والنزاهة خطاً أحمر لا مساس به.",
            book: "«نقد العقل العملي» لإيمانويل كانط و«ميثاق البوشيدو» للساموراي."
        }
    };

    const res = results[topType];
    const container = document.getElementById('quiz-box');
    container.innerHTML = `
        <div class="text-center py-8">
            <span class="text-6xl block mb-4">${res.icon}</span>
            <span class="text-xs text-amber-400 font-bold block mb-1">بوصلتك الفلسفية الأساسية:</span>
            <h3 class="text-2xl font-bold text-white mb-4">${res.title}</h3>
            <p class="text-zinc-300 text-sm leading-relaxed max-w-lg mx-auto mb-6 font-light">${res.desc}</p>
            <div class="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 max-w-md mx-auto mb-8 text-xs text-amber-300">
                <span class="font-bold">القراءة الموصى بها لك:</span> ${res.book}
            </div>
            <button onclick="quizIndex=0; quizScores={stoic:0,nietzsche:0,existential:0,kant:0}; renderQuiz();" class="px-6 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-sm transition-all">إعادة الاختبار</button>
        </div>
    `;
    window.appState.addXP(60, 'إكمال اختبار البوصلة الفلسفية');
}

// ==================== 13. AUDIO CONTROLS & EVENTS ====================
function initAudioControls() {
    const rainBtn = document.getElementById('audio-rain-btn');
    const fireBtn = document.getElementById('audio-fire-btn');
    const binauralBtn = document.getElementById('audio-binaural-btn');
    const stopBtn = document.getElementById('audio-stop-btn');
    const speakBtn = document.getElementById('speak-quote-btn');
    const copyQuoteBtn = document.getElementById('copy-quote-btn');
    const refreshQuoteBtn = document.getElementById('refresh-quote-btn');

    if (rainBtn) {
        rainBtn.onclick = () => {
            window.soundEngine.startAmbient('rain');
            window.appState.showNotification("تم تشغيل صوت المطر والرعد للتأمل", "info");
        };
    }
    if (fireBtn) {
        fireBtn.onclick = () => {
            window.soundEngine.startAmbient('fire');
            window.appState.showNotification("تم تشغيل صوت شعلة المعسكر", "info");
        };
    }
    if (binauralBtn) {
        binauralBtn.onclick = () => {
            window.soundEngine.startAmbient('binaural');
            window.appState.showNotification("تم تشغيل تردد التركيز الفائق (Alpha 8Hz)", "info");
        };
    }
    if (stopBtn) {
        stopBtn.onclick = () => {
            window.soundEngine.stopAmbient();
            window.appState.showNotification("تم إيقاف الصوت المحيطي", "info");
        };
    }

    if (speakBtn) {
        speakBtn.onclick = () => {
            if (currentQuote) {
                window.soundEngine.speak(`${currentQuote.text} — ${currentQuote.author}`);
            }
        };
    }
    if (copyQuoteBtn) {
        copyQuoteBtn.onclick = () => {
            if (currentQuote) {
                navigator.clipboard.writeText(`« ${currentQuote.text} » — ${currentQuote.author}`);
                window.appState.showNotification("تم نسخ الحكمة إلى الحافظة", "success");
            }
        };
    }
    if (refreshQuoteBtn) {
        refreshQuoteBtn.onclick = () => {
            window.soundEngine.playClick();
            renderQuote();
        };
    }

    // Library search
    const searchInput = document.getElementById('library-search-input');
    if (searchInput) {
        searchInput.oninput = (e) => {
            renderBooks(e.target.value.trim());
        };
    }

    // Save journal button
    const saveJournalBtn = document.getElementById('save-journal-btn');
    if (saveJournalBtn) {
        saveJournalBtn.onclick = saveJournalEntry;
    }
}


// ==================== 15. PHILOSOPHER ORACLE UI ====================
function initOracleChat() {
    const selector = document.getElementById('oracle-persona-select');
    const sendBtn = document.getElementById('oracle-send-btn');
    const input = document.getElementById('oracle-input');
    const chatBox = document.getElementById('oracle-chat-box');
    const introEl = document.getElementById('oracle-intro-text');

    if (!selector || !sendBtn || !input || !chatBox) return;

    selector.onchange = () => {
        const persona = window.philosopherOracle.setPhilosopher(selector.value);
        if (persona) {
            introEl.textContent = `« ${persona.tagline} »`;
            chatBox.innerHTML = `
                <div class="flex items-start gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 max-w-xl ml-auto">
                    <span class="text-2xl">${persona.avatar}</span>
                    <div>
                        <span class="font-bold text-amber-400 text-xs block mb-1">${persona.name}</span>
                        <p class="text-zinc-300 text-xs leading-relaxed">${persona.tagline}</p>
                    </div>
                </div>
            `;
        }
    };

    const handleSend = () => {
        const text = input.value.trim();
        if (!text) return;

        window.soundEngine.playClick();

        // User message
        chatBox.innerHTML += `
            <div class="flex items-start gap-3 p-4 rounded-xl bg-zinc-900 border border-white/5 max-w-xl mr-auto">
                <span class="text-xl">👤</span>
                <div>
                    <span class="font-bold text-zinc-400 text-xs block mb-1">أنت</span>
                    <p class="text-zinc-200 text-xs leading-relaxed">${text}</p>
                </div>
            </div>
        `;
        input.value = '';
        chatBox.scrollTop = chatBox.scrollHeight;

        // Oracle thinking & reply
        setTimeout(() => {
            const reply = window.philosopherOracle.ask(text);
            chatBox.innerHTML += `
                <div class="flex items-start gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 max-w-xl ml-auto animate-fade-in">
                    <span class="text-2xl">${reply.avatar}</span>
                    <div>
                        <span class="font-bold text-amber-400 text-xs block mb-1">${reply.philosopher}</span>
                        <p class="text-zinc-200 text-xs leading-relaxed font-serif-quote text-sm">« ${reply.response} »</p>
                    </div>
                </div>
            `;
            chatBox.scrollTop = chatBox.scrollHeight;
            window.appState.addXP(15, `محاورة ${reply.philosopher}`);
        }, 400);
    };

    sendBtn.onclick = handleSend;
    input.onkeydown = (e) => {
        if (e.key === 'Enter') handleSend();
    };
}

// ==================== 16. HABIT HEATMAP ====================
function renderHabitHeatmap() {
    const grid = document.getElementById('habit-heatmap-grid');
    if (!grid) return;

    let html = '';
    // 28 days of discipline
    for (let i = 0; i < 28; i++) {
        const isFilled = i < (window.appState.journal.length + 3);
        html += `
            <div title="يوم ${i + 1}" class="w-7 h-7 rounded-lg border border-white/5 flex items-center justify-center text-[10px] font-mono transition-all ${
                isFilled ? 'bg-amber-500/80 border-amber-400 text-black font-bold shadow-[0_0_10px_rgba(245,158,11,0.3)]' : 'bg-zinc-900 text-zinc-600'
            }">
                ${i + 1}
            </div>
        `;
    }
    grid.innerHTML = html;
}

// ==================== 14. BOOTSTRAP ====================
document.addEventListener('DOMContentLoaded', () => {
    window.appState.updateGamificationUI();
    initNavigation();
    renderQuote();
    initDailyChallenge();
    renderPhilosophies();
    renderRejections();
    renderPhilosophers();
    initBreathingCoach();
    renderDojoExercises();
    renderSimulator();
    renderBooks();
    renderJournalEntries();
    initVirtuesTracker();
    renderQuiz();
    initAudioControls();
    initOracleChat();
    renderHabitHeatmap();
    if (window.initConstellation) window.initConstellation('constellation-canvas');
});
