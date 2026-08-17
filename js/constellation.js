// Interactive Canvas Knowledge Constellation for "قلعة المحارب"

class ConstellationGraph {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.nodes = [];
        this.links = [];
        this.hoveredNode = null;
        this.draggedNode = null;
        this.activeNode = null;
        this.mouse = { x: -1000, y: -1000 };

        this.initData();
        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.initEvents();
        this.animate();
    }

    initData() {
        this.nodes = [
            { id: 1, name: "الرواقية", type: "core", x: 0.5, y: 0.45, radius: 24, color: "#f59e0b", desc: "السيادة الداخلية والصلابة النفسية المطلقة." },
            { id: 2, name: "ثنائية السيطرة", type: "concept", x: 0.35, y: 0.25, radius: 16, color: "#fbbf24", desc: "فصل ما تملك السيطرة عليه عما لا تملكه." },
            { id: 3, name: "Amor Fati", type: "concept", x: 0.65, y: 0.25, radius: 16, color: "#fbbf24", desc: "عشق القدر وجعل كل عقبة وقوداً للفضيلة." },
            { id: 4, name: "Memento Mori", type: "concept", x: 0.5, y: 0.18, radius: 16, color: "#fbbf24", desc: "تذكر الموت المحتوم لترتيب أولويات الشرف." },
            { id: 5, name: "إرادة القوة", type: "core", x: 0.25, y: 0.65, radius: 22, color: "#ef4444", desc: "نيتشه: الدافع الأسمى لتجاوز الذات وصناعة العظمة." },
            { id: 6, name: "الإنسان الأعلى", type: "concept", x: 0.15, y: 0.78, radius: 15, color: "#f87171", desc: "خلق قيمك الخاصة والتحرر من أخلاق القطيع." },
            { id: 7, name: "ميثاق البوشيدو", type: "core", x: 0.75, y: 0.65, radius: 22, color: "#10b981", desc: "طريق الساموراي: الشرف، الانضباط، والعيش مع الموت." },
            { id: 8, name: "الوجودية والتمرد", type: "core", x: 0.38, y: 0.82, radius: 20, color: "#a855f7", desc: "سارتر وكامو: الوجود يسبق الماهية وتحمل الحرية." },
            { id: 9, name: "العلاج بالمعنى", type: "core", x: 0.62, y: 0.82, radius: 20, color: "#3b82f6", desc: "فرانكل: المعنى في قلب المعاناة القصوى." },
            { id: 10, name: "أخلاقيات الواجب", type: "core", x: 0.5, y: 0.65, radius: 20, color: "#6366f1", desc: "كانط: افعل الصواب لأنه صواب ولو انهارت السماء." }
        ];

        this.links = [
            [1, 2], [1, 3], [1, 4], [1, 10],
            [5, 6], [5, 3], [5, 8],
            [7, 4], [7, 10], [7, 1],
            [8, 9], [8, 5],
            [9, 1], [9, 3],
            [10, 1]
        ];
    }

    resize() {
        if (!this.canvas) return;
        const rect = this.canvas.parentElement.getBoundingClientRect();
        const w = rect.width || this.canvas.clientWidth || 800;
        const h = rect.height || 520;
        this.width = this.canvas.width = w;
        this.height = this.canvas.height = h;

        this.nodes.forEach(node => {
            if (!node.actualX || node.actualX === 0) {
                node.actualX = node.x * this.width;
                node.actualY = node.y * this.height;
                node.vx = (Math.random() - 0.5) * 0.5;
                node.vy = (Math.random() - 0.5) * 0.5;
            }
        });
    }

    initEvents() {
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = e.clientX - rect.left;
            this.mouse.y = e.clientY - rect.top;

            if (this.draggedNode) {
                this.draggedNode.actualX = this.mouse.x;
                this.draggedNode.actualY = this.mouse.y;
            } else {
                this.hoveredNode = this.nodes.find(n => {
                    const dx = n.actualX - this.mouse.x;
                    const dy = n.actualY - this.mouse.y;
                    return Math.sqrt(dx * dx + dy * dy) < n.radius + 10;
                }) || null;
            }
        });

        this.canvas.addEventListener('mousedown', () => {
            if (this.hoveredNode) {
                this.draggedNode = this.hoveredNode;
                this.selectNode(this.hoveredNode);
            }
        });

        window.addEventListener('mouseup', () => {
            this.draggedNode = null;
        });
    }

    selectNode(node) {
        this.activeNode = node;
        const infoBox = document.getElementById('constellation-node-info');
        if (infoBox) {
            infoBox.innerHTML = `
                <div class="glass-card gold-border-glow p-5 rounded-2xl border border-amber-500/40">
                    <span class="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 font-bold mb-2 inline-block">${node.type === 'core' ? 'مذهب أساسي' : 'مفهوم محوري'}</span>
                    <h4 class="text-xl font-bold text-white mb-1" style="color: ${node.color}">${node.name}</h4>
                    <p class="text-zinc-300 text-xs leading-relaxed mb-3">${node.desc}</p>
                    <div class="text-[11px] text-zinc-500 font-mono">اضغط واسحب العقد للتفاعل مع الخريطة</div>
                </div>
            `;
        }
    }

    animate() {
        if (!this.ctx) return;
        
        // Auto check if canvas size needs refreshing
        if (this.canvas.width === 0 || this.canvas.width !== this.canvas.parentElement.clientWidth) {
            this.resize();
        }

        this.ctx.clearRect(0, 0, this.width, this.height);

        // Drift physics
        this.nodes.forEach(node => {
            if (node !== this.draggedNode) {
                node.actualX += node.vx;
                node.actualY += node.vy;

                if (node.actualX < node.radius || node.actualX > this.width - node.radius) node.vx *= -1;
                if (node.actualY < node.radius || node.actualY > this.height - node.radius) node.vy *= -1;
            }
        });

        // Draw Links
        this.ctx.lineWidth = 1.5;
        this.links.forEach(([fromId, toId]) => {
            const from = this.nodes.find(n => n.id === fromId);
            const to = this.nodes.find(n => n.id === toId);
            if (from && to && from.actualX && to.actualX) {
                const grad = this.ctx.createLinearGradient(from.actualX, from.actualY, to.actualX, to.actualY);
                grad.addColorStop(0, from.color + '66');
                grad.addColorStop(1, to.color + '66');
                this.ctx.strokeStyle = grad;
                this.ctx.beginPath();
                this.ctx.moveTo(from.actualX, from.actualY);
                this.ctx.lineTo(to.actualX, to.actualY);
                this.ctx.stroke();
            }
        });

        // Draw Nodes
        this.nodes.forEach(node => {
            if (!node.actualX) return;
            const isHover = node === this.hoveredNode || node === this.activeNode;

            // Glow
            this.ctx.shadowColor = node.color;
            this.ctx.shadowBlur = isHover ? 30 : 12;

            this.ctx.fillStyle = node.color;
            this.ctx.beginPath();
            this.ctx.arc(node.actualX, node.actualY, isHover ? node.radius + 5 : node.radius, 0, Math.PI * 2);
            this.ctx.fill();

            // Inner dark core
            this.ctx.shadowBlur = 0;
            this.ctx.fillStyle = '#07080a';
            this.ctx.beginPath();
            this.ctx.arc(node.actualX, node.actualY, (isHover ? node.radius + 5 : node.radius) * 0.65, 0, Math.PI * 2);
            this.ctx.fill();

            // Text Label
            this.ctx.fillStyle = isHover ? '#ffffff' : '#e2e8f0';
            this.ctx.font = `${isHover ? 'bold 13px' : '11px'} Alexandria, sans-serif`;
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(node.name, node.actualX, node.actualY + node.radius + 16);
        });

        requestAnimationFrame(() => this.animate());
    }
}

window.initConstellation = (canvasId) => {
    window.constellationInstance = new ConstellationGraph(canvasId);
};
