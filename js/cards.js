// 3D Wisdom Cards Deck Engine for "قلعة المحارب"

const tarotDeck = [
    { id: 1, title: "صخرة سيزيف (The Stone)", archetype: "التمرد والصمود", icon: "🪨", quote: "يجب أن نتخيل سيزيف سعيداً وهو يدحرج صخرته.", directive: "اليوم، واجه روتينك المتكرر والمهام الثقيلة ليس بتأفف، بل بتمرد وكبرياء وفرح داخلي." },
    { id: 2, title: "خيمة الإمبراطور (The Emperor)", archetype: "الواجب والتواضع", icon: "👑", quote: "عش كإنسان نبيل حتى لو كنت وحيداً في خيمتك.", directive: "أدِّ واجبك اليوم في الخفاء دون انتظار تصفيق أو مديح من أحد." },
    { id: 3, title: "سيف الساموراي (The Katana)", archetype: "الحسم الفوري", icon: "⚔️", quote: "التردد في لحظة الهجوم يجلب الموت.", directive: "حدد قراراً واحداً كنت تؤجله بدافع الخوف، واحسمه اليوم بشكل قاطع." },
    { id: 4, title: "مطرقة نيتشه (The Hammer)", archetype: "تجاوز الذات", icon: "🔨", quote: "ما لا يقتلني يجعلني أقوى.", directive: "تحدَّ نفسك اليوم في نقطة ضعف تخاف منها؛ ارفع الحمل أو خض المحادثة الصعبة." },
    { id: 5, title: "منارة المعنى (The Lighthouse)", archetype: "الأمل الصامد", icon: "🗼", quote: "المعاناة تتوقف عن كونها جحيماً حين تكتسب معنى.", directive: "إذا واجهت ألماً اليوم، اسأل نفسك: ما هو الدرس والقوة التي يمنحني إياها؟" },
    { id: 6, title: "صامت الرواقية (The Stillness)", archetype: "الصمت الحكيم", icon: "🤫", quote: "الصمت أفضل جواب لمن يسعى لاستفزازك.", directive: "امتنع اليوم عن التبرير أو الجدال الفارغ في وسائل التواصل أو مع السفهاء." },
    { id: 7, title: "مرآة المساءلة (The Mirror)", archetype: "الصدق القاسي", icon: "🪞", quote: "كن قاضياً صارماً على نفسك، ورحيماً مع الآخرين.", directive: "قف أمام المرآة واعترف لنفسك بذنوبك وعيوبك دون اختلاق أعذار للظروف." },
    { id: 8, title: "شعلة Amor Fati", archetype: "عشق المصير", icon: "🔥", quote: "لا تطلب تغيير القدر، بل اجعله وقوداً لمسيرتك.", directive: "أي عائق يظهر في يومك، قل فوراً: «ممتاز! هذا ما كنت أحتاجه لأثبت صلابتي»." }
];

function drawWisdomCard() {
    const card = tarotDeck[Math.floor(Math.random() * tarotDeck.length)];
    const cardEl = document.getElementById('wisdom-card-display');
    if (!cardEl) return;

    window.soundEngine.playClick();

    // 3D Flip animation
    cardEl.style.transform = 'rotateY(90deg) scale(0.9)';
    cardEl.style.opacity = '0.5';

    setTimeout(() => {
        cardEl.innerHTML = `
            <div class="glass-card gold-border-glow rounded-3xl p-8 text-center relative overflow-hidden shadow-[0_0_50px_rgba(245,158,11,0.2)]">
                <div class="text-6xl mb-4 transform hover:scale-110 transition-transform">${card.icon}</div>
                <span class="text-xs px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 font-bold border border-amber-500/30 mb-2 inline-block">${card.archetype}</span>
                <h3 class="text-2xl font-bold text-white mb-3">${card.title}</h3>
                <p class="text-zinc-300 font-serif-quote text-base italic mb-6 leading-relaxed bg-black/40 p-4 rounded-xl border border-white/5">« ${card.quote} »</p>
                <div class="text-xs text-amber-300 bg-amber-950/40 border border-amber-500/30 p-4 rounded-xl text-right leading-relaxed">
                    <span class="font-bold text-amber-400 block mb-1">⚡ تكليف المحارب لليوم:</span>
                    ${card.directive}
                </div>
            </div>
        `;
        cardEl.style.transform = 'rotateY(0deg) scale(1)';
        cardEl.style.opacity = '1';
        window.appState.addXP(25, `سحب بطاقة الحكمة: ${card.title}`);
    }, 250);
}

window.drawWisdomCard = drawWisdomCard;
