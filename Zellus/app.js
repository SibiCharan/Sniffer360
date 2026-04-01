/* =========================================================
   AeroSense - Dashboard Logic
   ========================================================= */

// --- 1. Ticker ---
let ticker = 0;
const tickerEl = document.getElementById('time-ticker');
setInterval(() => {
    ticker++;
    tickerEl.innerText = ticker;
}, 1000);

// Colors
const colors = {
    red: '#E54B4B',
    orange: '#F5A623',
    green: '#10B981',
    lineGuide: '#3e3e42'
};

// --- 2. Chart.js Line Chart ---
const ctxChart = document.getElementById('lineChart').getContext('2d');
Chart.defaults.color = '#88888A';
Chart.defaults.font.family = "'Roboto Mono', monospace";
Chart.defaults.font.size = 10;

// Base data representing typical variations
const initLabels = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30','13:00','13:30','14:00'];
const dataCO = [11, 13, 15, 18, 20, 38, 32, 29, 28, 32, 35]; // Red
const dataCO2 = [5.5, 5.8, 6.2, 6.5, 7.2, 7.5, 7.8, 7.9, 8.0, 7.9, 8.1]; // Orange (Scaled to match graph look)
const dataCH4 = [16, 16.5, 17, 18, 19, 20, 20.5, 21, 22, 21, 21]; // Green

const lineChart = new Chart(ctxChart, {
    type: 'line',
    data: {
        labels: initLabels,
        datasets: [
            {
                label: 'CO (ppm)',
                data: dataCO,
                borderColor: colors.red,
                borderWidth: 2,
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 4,
                backgroundColor: colors.red
            },
            {
                label: 'CO₂ (/100 ppm)',
                data: dataCO2,
                borderColor: colors.orange,
                borderWidth: 2,
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 4,
                backgroundColor: colors.orange
            },
            {
                label: 'CH₄ (x10 ppm)',
                data: dataCH4,
                borderColor: colors.green,
                borderWidth: 2,
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 4,
                backgroundColor: colors.green
            }
        ]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 0 }, // Disable animation for immediate data terminal feel
        plugins: {
            legend: {
                position: 'bottom',
                align: 'start',
                labels: {
                    usePointStyle: true,
                    boxWidth: 8,
                    color: '#FFF',
                    padding: 20
                }
            },
            tooltip: {
                backgroundColor: '#1E1E1E',
                titleColor: '#FFF',
                bodyColor: '#CCC',
                borderColor: '#3E3E42',
                borderWidth: 1,
                cornerRadius: 4,
                displayColors: true,
                boxPadding: 4
            }
        },
        scales: {
            x: {
                grid: {
                    color: colors.lineGuide,
                    drawBorder: false
                },
                ticks: {
                    maxRotation: 45,
                    minRotation: 45
                }
            },
            y: {
                grid: {
                    color: colors.lineGuide,
                    drawBorder: false
                },
                min: 0,
                max: 40,
                ticks: {
                    stepSize: 5
                }
            }
        }
    }
});

// --- 3. Heatmap Canvas Logic ---
const canvas = document.getElementById('heatmapCanvas');
const ctx = canvas.getContext('2d');

const mapImg = new Image();
mapImg.src = 'assets/zone_map.jpg'; // Path where the user should place their downloaded image

let points = [
    { x: 50, y: 50, vx: 0.08, vy: 0.06, color: colors.red, glow: 'rgba(229, 75, 75, 0.2)', pulse: 0 },
    { x: 200, y: 150, vx: -0.1, vy: 0.04, color: colors.orange, glow: 'rgba(245, 166, 35, 0.2)', pulse: 10 },
    { x: 150, y: 250, vx: 0.07, vy: -0.12, color: colors.green, glow: 'rgba(16, 185, 129, 0.2)', pulse: 20 },
    { x: 280, y: 100, vx: -0.09, vy: -0.05, color: colors.green, glow: 'rgba(16, 185, 129, 0.2)', pulse: 30 }
];

function drawHeatmap() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;
    const w = canvas.width;
    const h = canvas.height;
    
    // Clear and draw image or fallback grid
    ctx.clearRect(0, 0, w, h);
    if (mapImg.complete && mapImg.naturalHeight !== 0) {
        ctx.drawImage(mapImg, 0, 0, w, h);
    } else {
        // Fallback grid if image is missing
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        const gridSize = 30;
        for(let x=0; x<w; x+=gridSize) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke(); }
        for(let y=0; y<h; y+=gridSize) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }
    }
    
    // Draw and animate moving points
    points.forEach(p => {
        // Move
        p.x += p.vx;
        p.y += p.vy;
        
        // Bounce on edges
        if(p.x < 15 || p.x > w - 15) p.vx *= -1;
        if(p.y < 15 || p.y > h - 15) p.vy *= -1;
        
        // Pulse logic
        p.pulse += 0.2;
        if(p.pulse > 40) p.pulse = 15;
        
        // Inner core
        ctx.beginPath();
        ctx.arc(p.x, p.y, 12, 0, Math.PI*2);
        ctx.fillStyle = p.color;
        ctx.fill();
        
        // Inner dot
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI*2);
        ctx.fillStyle = '#FFF';
        ctx.fill();
        
        // Glow
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.pulse, 0, Math.PI*2);
        ctx.fillStyle = p.glow;
        ctx.fill();
    });

    requestAnimationFrame(drawHeatmap);
}
drawHeatmap();

// --- 4. Simple Data Mutation Loop (Top Headers) ---
const els = {
    co: document.getElementById('val-co'),
    co2: document.getElementById('val-co2'),
    ch4: document.getElementById('val-ch4'),
    vocs: document.getElementById('val-vocs'),
    aqi: document.getElementById('val-aqi')
};

setInterval(() => {
    // Current values
    let currentCO = parseFloat(els.co.innerText);
    let currentCO2 = parseFloat(els.co2.innerText);
    let currentCH4 = parseFloat(els.ch4.innerText);
    let currentVOCs = parseFloat(els.vocs.innerText);

    // Mean-reverting aggressive bounce (forces up and down graph movement)
    let co = currentCO + (30 - currentCO) * 0.1 + (Math.random() * 12 - 6);
    let co2 = currentCO2 + (800 - currentCO2) * 0.1 + (Math.random() * 100 - 50);
    let ch4 = currentCH4 + (2.0 - currentCH4) * 0.1 + (Math.random() * 0.8 - 0.4);
    let vocs = currentVOCs + (0.3 - currentVOCs) * 0.1 + (Math.random() * 0.2 - 0.1);

    // Hard floors
    if(co < 0) co = Math.random() * 5;
    if(co2 < 300) co2 = 300 + Math.random() * 50;
    if(ch4 < 0) ch4 = Math.random() * 0.5;
    if(vocs < 0) vocs = Math.random() * 0.1;

    // Keep numbers locked
    els.co.innerText = co.toFixed(1);
    els.co2.innerText = Math.round(co2);
    els.ch4.innerText = ch4.toFixed(2);
    els.vocs.innerText = vocs.toFixed(2);
    
    // Auto-update Drone Fleet Table using Live Overview Data
    document.getElementById('pd-co-0').innerText = co.toFixed(1);
    document.getElementById('pd-co2-0').innerText = Math.round(co2);
    
    let d2co = Math.max(0, co - (5 + Math.random()*2));
    let d2co2 = Math.max(0, co2 - (100 + Math.random()*20));
    document.getElementById('pd-co-1').innerText = d2co.toFixed(1);
    document.getElementById('pd-co2-1').innerText = Math.round(d2co2);
    
    let d4co = Math.max(0, co - (15 + Math.random()*2));
    let d4co2 = Math.max(0, co2 - (300 + Math.random()*20));
    document.getElementById('pd-co-2').innerText = d4co.toFixed(1);
    document.getElementById('pd-co2-2').innerText = Math.round(d4co2);
    
    // Determine dynamic tags and border colors based on CO reading
    [
        { id: 0, val: co }, { id: 1, val: d2co }, { id: 2, val: d4co }
    ].forEach(d => {
        let tag = document.getElementById(`pd-sts-${d.id}`);
        let cellColor = document.getElementById(`pd-co-${d.id}`);
        if(d.val > 25) { tag.className = 'status-tag red'; tag.innerText = 'ALERT'; cellColor.className = 'mono b-r'; }
        else if(d.val > 9) { tag.className = 'status-tag orange'; tag.innerText = 'WARN'; cellColor.className = 'mono b-o'; }
        else { tag.className = 'status-tag green'; tag.innerText = 'SAFE'; cellColor.className = 'mono b-g'; }
    });
    
    // Create new time label
    const nowStr = new Date().toLocaleTimeString('en-US', {hour12:false, hour:'2-digit', minute:'2-digit', second:'2-digit'});
    
    // Shift Data Arrays
    lineChart.data.labels.push(nowStr);
    lineChart.data.labels.shift();

    lineChart.data.datasets[0].data.push(co);
    lineChart.data.datasets[0].data.shift();

    lineChart.data.datasets[1].data.push(co2 / 100); 
    lineChart.data.datasets[1].data.shift();

    lineChart.data.datasets[2].data.push(ch4 * 10);
    lineChart.data.datasets[2].data.shift();

    lineChart.update('none'); // Smooth terminal update
    
    ticker = 0; // reset ticker on update
    tickerEl.innerText = 0;
}, 1000);

// --- 5. Threshold Limits Auto-Updater (Every 10 seconds) ---
setInterval(() => {
    const thrCO = (Math.random() * 35).toFixed(1);
    const thrCO2 = Math.round(400 + Math.random() * 600);
    const thrCH4 = (Math.random() * 2.5).toFixed(2);
    const thrVOCs = (Math.random() * 1.0).toFixed(2);

    const updateThr = (val, max, elIdNum, elIdBar, warnNum, errNum, unit) => {
        let pct = (val / max) * 100;
        if(pct > 100) pct = 100;
        
        let color = 'green';
        if (val > errNum) color = 'red';
        else if (val > warnNum) color = 'orange';

        document.getElementById(elIdNum).innerText = `${val} ${unit}`;
        document.getElementById(elIdNum).className = `col-${color} mono`;
        
        const bar = document.getElementById(elIdBar);
        bar.style.width = `${pct}%`;
        bar.className = `bar-fill bg-${color}`;
        bar.style.transition = 'width 1s ease-in-out'; // add smooth transition locally
    };

    updateThr(thrCO, 40, 'val-thr-co', 'bar-thr-co', 9, 25, 'ppm');
    updateThr(thrCO2, 1000, 'val-thr-co2', 'bar-thr-co2', 600, 800, 'ppm');
    updateThr(thrCH4, 3.0, 'val-thr-ch4', 'bar-thr-ch4', 1.8, 2.0, 'ppm');
    updateThr(thrVOCs, 1.5, 'val-thr-vocs', 'bar-thr-vocs', 0.5, 0.9, 'mg/m³');

}, 10000);
