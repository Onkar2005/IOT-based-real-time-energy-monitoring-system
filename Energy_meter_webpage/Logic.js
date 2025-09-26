// Global variables
let authToken = localStorage.getItem('blynkAuthToken') || '';
let isConnected = false;
let updateInterval;
let gauges = {};

// Sensor data configuration
const sensorConfig = {
    voltage: { min: 0, max: 300, pin: 'V0', color: ['#00ff88', '#00cc6a'] },
    current: { min: 0, max: 20, pin: 'V1', color: ['#ffaa00', '#ff8800'] },
    power: { min: 0, max: 5000, pin: 'V2', color: ['#ff4444', '#cc0000'] },
    energy: { min: 0, max: 100, pin: 'V3', color: ['#aa88ff', '#8866cc'] },
    frequency: { min: 45, max: 65, pin: 'V4', color: ['#00d4ff', '#0099cc'] },
    powerFactor: { min: 0, max: 1, pin: 'V5', color: ['#88ff88', '#66cc66'] }
};

// Current sensor data
let sensorData = {
    voltage: 0,
    current: 0,
    power: 0,
    energy: 0,
    frequency: 0,
    powerFactor: 0
};

// Circular Gauge Class
class CircularGauge {
    constructor(canvasId, config) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.config = config;
        this.currentValue = 0;
        this.targetValue = 0;
        this.animationId = null;
        
        this.setupCanvas();
        this.draw();
    }
    
    setupCanvas() {
        const dpr = window.devicePixelRatio || 1;
        const rect = this.canvas.getBoundingClientRect();
        
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        this.ctx.scale(dpr, dpr);
        
        this.centerX = rect.width / 2;
        this.centerY = rect.height / 2;
        this.radius = Math.min(this.centerX, this.centerY) - 20;
    }
    
    setValue(value) {
        this.targetValue = Math.max(this.config.min, Math.min(this.config.max, value));
        this.animateToTarget();
    }
    
    animateToTarget() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        const animate = () => {
            const diff = this.targetValue - this.currentValue;
            if (Math.abs(diff) > 0.01) {
                this.currentValue += diff * 0.08;
                this.draw();
                this.animationId = requestAnimationFrame(animate);
            } else {
                this.currentValue = this.targetValue;
                this.draw();
            }
        };
        
        animate();
    }
    
    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        const startAngle = -Math.PI * 0.75;
        const endAngle = Math.PI * 0.75;
        const totalAngle = endAngle - startAngle;
        
        // Calculate progress
        const progress = (this.currentValue - this.config.min) / (this.config.max - this.config.min);
        const currentAngle = startAngle + (totalAngle * progress);
        
        // Draw background arc
        this.drawArc(startAngle, endAngle, '#333', 12, 0.3);
        
        // Draw progress arc with gradient
        if (progress > 0) {
            this.drawProgressArc(startAngle, currentAngle, progress);
        }
        
        // Draw tick marks
        this.drawTickMarks(startAngle, endAngle);
        
        // Draw glow effect
        if (progress > 0) {
            this.drawGlow(startAngle, currentAngle);
        }
    }
    
    drawArc(startAngle, endAngle, color, lineWidth, alpha = 1) {
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.radius, startAngle, endAngle);
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = lineWidth;
        this.ctx.lineCap = 'round';
        this.ctx.globalAlpha = alpha;
        this.ctx.stroke();
        this.ctx.globalAlpha = 1;
    }
    
    drawProgressArc(startAngle, currentAngle, progress) {
        // Create gradient
        const gradient = this.ctx.createLinearGradient(
            this.centerX - this.radius, this.centerY,
            this.centerX + this.radius, this.centerY
        );
        gradient.addColorStop(0, this.config.color[0]);
        gradient.addColorStop(1, this.config.color[1]);
        
        // Determine color based on progress
        let strokeColor = gradient;
        if (progress > 0.8) {
            strokeColor = '#ff4444'; // Danger
        } else if (progress > 0.6) {
            strokeColor = '#ffaa00'; // Warning
        }
        
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.radius, startAngle, currentAngle);
        this.ctx.strokeStyle = strokeColor;
        this.ctx.lineWidth = 12;
        this.ctx.lineCap = 'round';
        this.ctx.stroke();
    }
    
    drawTickMarks(startAngle, endAngle) {
        const tickCount = 10;
        const angleStep = (endAngle - startAngle) / tickCount;
        
        for (let i = 0; i <= tickCount; i++) {
            const angle = startAngle + (angleStep * i);
            const isMainTick = i % 2 === 0;
            const tickLength = isMainTick ? 15 : 8;
            const tickWidth = isMainTick ? 3 : 2;
            
            const x1 = this.centerX + Math.cos(angle) * (this.radius - tickLength);
            const y1 = this.centerY + Math.sin(angle) * (this.radius - tickLength);
            const x2 = this.centerX + Math.cos(angle) * (this.radius - 5);
            const y2 = this.centerY + Math.sin(angle) * (this.radius - 5);
            
            this.ctx.beginPath();
            this.ctx.moveTo(x1, y1);
            this.ctx.lineTo(x2, y2);
            this.ctx.strokeStyle = isMainTick ? '#666' : '#444';
            this.ctx.lineWidth = tickWidth;
            this.ctx.stroke();
        }
    }
    
    drawGlow(startAngle, currentAngle) {
        this.ctx.shadowColor = this.config.color[0];
        this.ctx.shadowBlur = 20;
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.radius, startAngle, currentAngle);
        this.ctx.strokeStyle = this.config.color[0];
        this.ctx.lineWidth = 3;
        this.ctx.lineCap = 'round';
        this.ctx.stroke();
        this.ctx.shadowBlur = 0;
    }
}

// Initialize application
function init() {
    // Set up auth token input
    const authInput = document.getElementById('authToken');
    if (authToken) {
        authInput.value = authToken;
    }
    
    // Create gauges
    Object.keys(sensorConfig).forEach(sensor => {
        gauges[sensor] = new CircularGauge(`${sensor}Gauge`, sensorConfig[sensor]);
    });
    
    // Start data fetching if token exists
    if (authToken) {
        connectToBlynk();
    }
    
    updateStatus('disconnected', 'Not Connected');
}

// Connect to Blynk
function connectToBlynk() {
    const tokenInput = document.getElementById('authToken');
    const newToken = tokenInput.value.trim();
    
    if (!newToken) {
        alert('Please enter your Blynk Auth Token');
        return;
    }
    
    authToken = newToken;
    localStorage.setItem('blynkAuthToken', authToken);
    
    updateStatus('connecting', 'Connecting...');
    
    // Clear existing interval
    if (updateInterval) {
        clearInterval(updateInterval);
    }
    
    // Start data fetching
    fetchSensorData();
    updateInterval = setInterval(fetchSensorData, 2000);
}

// Fetch sensor data from Blynk
async function fetchSensorData() {
    if (!authToken) return;
    
    try {
        const baseUrl = 'https://blynk.cloud/external/api';
        const promises = Object.values(sensorConfig).map(config => 
            fetch(`${baseUrl}/get?token=${authToken}&${config.pin}`)
        );
        
        const responses = await Promise.all(promises);
        const data = await Promise.all(responses.map(r => r.text()));
        
        // Update sensor data
        const sensors = Object.keys(sensorConfig);
        sensors.forEach((sensor, index) => {
            const value = parseFloat(data[index]) || 0;
            sensorData[sensor] = value;
            updateGaugeDisplay(sensor, value);
        });
        
        updateStatus('connected', 'Connected');
        updateLastUpdated();
        
    } catch (error) {
        console.error('Error fetching data:', error);
        updateStatus('disconnected', 'Connection Error');
    }
}

// Update individual gauge display
function updateGaugeDisplay(sensor, value) {
    const config = sensorConfig[sensor];
    
    // Update gauge
    if (gauges[sensor]) {
        gauges[sensor].setValue(value);
    }
    
    // Update value display
    const valueElement = document.getElementById(`${sensor}Value`);
    if (valueElement) {
        valueElement.textContent = value.toFixed(1);
    }
    
    // Update percentage
    const percentage = ((value - config.min) / (config.max - config.min)) * 100;
    const clampedPercentage = Math.max(0, Math.min(100, percentage));
    
    const percentElement = document.getElementById(`${sensor}Percent`);
    if (percentElement) {
        percentElement.textContent = `${clampedPercentage.toFixed(0)}%`;
    }
    
    // Update progress bar
    const progressElement = document.getElementById(`${sensor}Progress`);
    if (progressElement) {
        progressElement.style.width = `${clampedPercentage}%`;
    }
}

// Update connection status
function updateStatus(status, text) {
    const statusDot = document.getElementById('statusDot');
    const statusText = document.getElementById('statusText');
    
    statusDot.className = `status-dot ${status}`;
    statusText.textContent = text;
    isConnected = status === 'connected';
}

// Update last updated time
function updateLastUpdated() {
    const lastUpdateElement = document.getElementById('lastUpdate');
    const now = new Date();
    lastUpdateElement.textContent = `Last updated: ${now.toLocaleTimeString()}`;
}

// Handle window resize
function handleResize() {
    Object.values(gauges).forEach(gauge => {
        gauge.setupCanvas();
        gauge.draw();
    });
}

// Event listeners
window.addEventListener('load', init);
window.addEventListener('resize', handleResize);

// Simulate demo data (remove this in production)
function startDemo() {
    setInterval(() => {
        if (!isConnected) {
            // Generate random demo data
            sensorData.voltage = 220 + Math.random() * 20;
            sensorData.current = 5 + Math.random() * 10;
            sensorData.power = sensorData.voltage * sensorData.current * Math.random();
            sensorData.energy = Math.random() * 50;
            sensorData.frequency = 50 + Math.random() * 2;
            sensorData.powerFactor = 0.7 + Math.random() * 0.3;
            
            Object.keys(sensorData).forEach(sensor => {
                updateGaugeDisplay(sensor, sensorData[sensor]);
            });
        }
    }, 1000);
}

// Uncomment the line below to enable demo mode
// startDemo();