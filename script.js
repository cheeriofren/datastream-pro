// Global variables
let starfieldCanvas, starfieldCtx;
let lightCurveCanvas, lightCurveCtx;
let detailedLightCurveCanvas, detailedLightCurveCtx;
let interactiveCanvas, interactiveCtx;
let stars = [];
let animationId;
let labState = 'raw'; // raw, fitted, analyzed

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeStarfield();
    initializeLightCurves();
    initializeInteractiveLab();
    setupEventListeners();
    setupScrollAnimations();
});

// Starfield Animation
function initializeStarfield() {
    starfieldCanvas = document.getElementById('starfield-canvas');
    starfieldCtx = starfieldCanvas.getContext('2d');
    
    // Set canvas size
    resizeStarfield();
    window.addEventListener('resize', resizeStarfield);
    
    // Create stars
    createStars();
    
    // Start animation
    animateStarfield();
}

function resizeStarfield() {
    starfieldCanvas.width = window.innerWidth;
    starfieldCanvas.height = window.innerHeight;
}

function createStars() {
    stars = [];
    const numStars = 200;
    
    for (let i = 0; i < numStars; i++) {
        stars.push({
            x: Math.random() * starfieldCanvas.width,
            y: Math.random() * starfieldCanvas.height,
            size: Math.random() * 2 + 0.5,
            opacity: Math.random() * 0.8 + 0.2,
            twinkleSpeed: Math.random() * 0.02 + 0.01,
            twinklePhase: Math.random() * Math.PI * 2
        });
    }
}

function animateStarfield() {
    starfieldCtx.clearRect(0, 0, starfieldCanvas.width, starfieldCanvas.height);
    
    // Slowly pan the starfield
    const time = Date.now() * 0.00005;
    
    stars.forEach((star, index) => {
        // Update twinkle
        star.twinklePhase += star.twinkleSpeed;
        const twinkle = Math.sin(star.twinklePhase) * 0.3 + 0.7;
        
        // Calculate position with slow panning
        const x = (star.x + time * 10) % (starfieldCanvas.width + 50) - 25;
        const y = star.y;
        
        // Draw star
        starfieldCtx.save();
        starfieldCtx.globalAlpha = star.opacity * twinkle;
        starfieldCtx.fillStyle = '#ffffff';
        starfieldCtx.beginPath();
        starfieldCtx.arc(x, y, star.size, 0, Math.PI * 2);
        starfieldCtx.fill();
        starfieldCtx.restore();
    });
    
    animationId = requestAnimationFrame(animateStarfield);
}

// Light Curve Visualizations
function initializeLightCurves() {
    // Method section light curve
    lightCurveCanvas = document.getElementById('light-curve-canvas');
    if (lightCurveCanvas) {
        lightCurveCtx = lightCurveCanvas.getContext('2d');
        drawMethodLightCurve();
    }
    
    // Data section detailed light curve
    detailedLightCurveCanvas = document.getElementById('detailed-light-curve');
    if (detailedLightCurveCanvas) {
        detailedLightCurveCtx = detailedLightCurveCanvas.getContext('2d');
        drawDetailedLightCurve();
    }
}

function drawMethodLightCurve() {
    const width = lightCurveCanvas.width;
    const height = lightCurveCanvas.height;
    const padding = 30;
    
    lightCurveCtx.clearRect(0, 0, width, height);
    
    // Draw axes
    lightCurveCtx.strokeStyle = '#cbd5e0';
    lightCurveCtx.lineWidth = 2;
    lightCurveCtx.beginPath();
    lightCurveCtx.moveTo(padding, height - padding);
    lightCurveCtx.lineTo(width - padding, height - padding);
    lightCurveCtx.moveTo(padding, height - padding);
    lightCurveCtx.lineTo(padding, padding);
    lightCurveCtx.stroke();
    
    // Draw labels
    lightCurveCtx.fillStyle = '#a0aec0';
    lightCurveCtx.font = '12px Inter';
    lightCurveCtx.textAlign = 'center';
    lightCurveCtx.fillText('Time', width / 2, height - 5);
    
    lightCurveCtx.save();
    lightCurveCtx.translate(15, height / 2);
    lightCurveCtx.rotate(-Math.PI / 2);
    lightCurveCtx.fillText('Brightness', 0, 0);
    lightCurveCtx.restore();
    
    // Draw light curve with transit
    const dataPoints = generateTransitData(100, width - 2 * padding, height - 2 * padding, padding);
    
    lightCurveCtx.strokeStyle = '#667eea';
    lightCurveCtx.lineWidth = 3;
    lightCurveCtx.beginPath();
    
    dataPoints.forEach((point, index) => {
        if (index === 0) {
            lightCurveCtx.moveTo(point.x, point.y);
        } else {
            lightCurveCtx.lineTo(point.x, point.y);
        }
    });
    
    lightCurveCtx.stroke();
    
    // Animate the transit dip
    animateTransitDip();
}

function generateTransitData(numPoints, graphWidth, graphHeight, padding) {
    const points = [];
    const baselineY = padding + graphHeight * 0.3;
    const transitDepth = graphHeight * 0.15;
    const transitStart = 0.4;
    const transitEnd = 0.6;
    
    for (let i = 0; i < numPoints; i++) {
        const x = padding + (i / (numPoints - 1)) * graphWidth;
        const phase = i / (numPoints - 1);
        
        let y = baselineY;
        
        // Create transit dip
        if (phase >= transitStart && phase <= transitEnd) {
            const transitPhase = (phase - transitStart) / (transitEnd - transitStart);
            const dipAmount = Math.sin(transitPhase * Math.PI) * transitDepth;
            y = baselineY + dipAmount;
        }
        
        points.push({ x, y });
    }
    
    return points;
}

function animateTransitDip() {
    // This will be called by the planet orbit animation to sync the light curve
    const planetElement = document.querySelector('.planet-transit');
    if (planetElement) {
        const animationDuration = 6000; // 6 seconds
        let startTime = null;
        
        function updateLightCurve(timestamp) {
            if (!startTime) startTime = timestamp;
            const elapsed = timestamp - startTime;
            const progress = (elapsed % animationDuration) / animationDuration;
            
            // Redraw the light curve with current transit state
            drawMethodLightCurve();
            
            // Highlight the current position on the curve
            const transitPhase = progress;
            const width = lightCurveCanvas.width;
            const padding = 30;
            const x = padding + transitPhase * (width - 2 * padding);
            
            lightCurveCtx.fillStyle = '#ffd700';
            lightCurveCtx.beginPath();
            lightCurveCtx.arc(x, padding + (lightCurveCanvas.height - 2 * padding) * 0.3, 4, 0, Math.PI * 2);
            lightCurveCtx.fill();
            
            requestAnimationFrame(updateLightCurve);
        }
        
        requestAnimationFrame(updateLightCurve);
    }
}

function drawDetailedLightCurve() {
    const width = detailedLightCurveCanvas.width;
    const height = detailedLightCurveCanvas.height;
    const padding = 50;
    
    detailedLightCurveCtx.clearRect(0, 0, width, height);
    
    // Draw grid
    detailedLightCurveCtx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    detailedLightCurveCtx.lineWidth = 1;
    
    // Vertical grid lines
    for (let i = 1; i < 5; i++) {
        const x = padding + (i / 5) * (width - 2 * padding);
        detailedLightCurveCtx.beginPath();
        detailedLightCurveCtx.moveTo(x, padding);
        detailedLightCurveCtx.lineTo(x, height - padding);
        detailedLightCurveCtx.stroke();
    }
    
    // Horizontal grid lines
    for (let i = 1; i < 4; i++) {
        const y = padding + (i / 4) * (height - 2 * padding);
        detailedLightCurveCtx.beginPath();
        detailedLightCurveCtx.moveTo(padding, y);
        detailedLightCurveCtx.lineTo(width - padding, y);
        detailedLightCurveCtx.stroke();
    }
    
    // Draw axes
    detailedLightCurveCtx.strokeStyle = '#cbd5e0';
    detailedLightCurveCtx.lineWidth = 2;
    detailedLightCurveCtx.beginPath();
    detailedLightCurveCtx.moveTo(padding, height - padding);
    detailedLightCurveCtx.lineTo(width - padding, height - padding);
    detailedLightCurveCtx.moveTo(padding, height - padding);
    detailedLightCurveCtx.lineTo(padding, padding);
    detailedLightCurveCtx.stroke();
    
    // Draw detailed light curve
    const dataPoints = generateDetailedTransitData(200, width - 2 * padding, height - 2 * padding, padding);
    
    // Draw data points
    detailedLightCurveCtx.fillStyle = '#48bb78';
    dataPoints.forEach(point => {
        detailedLightCurveCtx.beginPath();
        detailedLightCurveCtx.arc(point.x, point.y, 2, 0, Math.PI * 2);
        detailedLightCurveCtx.fill();
    });
    
    // Draw smooth curve
    detailedLightCurveCtx.strokeStyle = '#ed8936';
    detailedLightCurveCtx.lineWidth = 3;
    detailedLightCurveCtx.beginPath();
    
    const smoothPoints = generateSmoothCurve(dataPoints);
    smoothPoints.forEach((point, index) => {
        if (index === 0) {
            detailedLightCurveCtx.moveTo(point.x, point.y);
        } else {
            detailedLightCurveCtx.lineTo(point.x, point.y);
        }
    });
    
    detailedLightCurveCtx.stroke();
    
    // Add labels
    detailedLightCurveCtx.fillStyle = '#a0aec0';
    detailedLightCurveCtx.font = '14px Inter';
    detailedLightCurveCtx.textAlign = 'center';
    detailedLightCurveCtx.fillText('Time (hours)', width / 2, height - 10);
    
    detailedLightCurveCtx.save();
    detailedLightCurveCtx.translate(20, height / 2);
    detailedLightCurveCtx.rotate(-Math.PI / 2);
    detailedLightCurveCtx.fillText('Relative Brightness', 0, 0);
    detailedLightCurveCtx.restore();
}

function generateDetailedTransitData(numPoints, graphWidth, graphHeight, padding) {
    const points = [];
    const baselineY = padding + graphHeight * 0.2;
    const transitDepth = graphHeight * 0.1;
    const transitStart = 0.35;
    const transitEnd = 0.65;
    const noiseLevel = 5;
    
    for (let i = 0; i < numPoints; i++) {
        const x = padding + (i / (numPoints - 1)) * graphWidth;
        const phase = i / (numPoints - 1);
        
        let y = baselineY;
        
        // Create transit dip
        if (phase >= transitStart && phase <= transitEnd) {
            const transitPhase = (phase - transitStart) / (transitEnd - transitStart);
            const dipAmount = Math.sin(transitPhase * Math.PI) * transitDepth;
            y = baselineY + dipAmount;
        }
        
        // Add noise
        y += (Math.random() - 0.5) * noiseLevel;
        
        points.push({ x, y });
    }
    
    return points;
}

function generateSmoothCurve(dataPoints) {
    // Simple smoothing algorithm
    const smoothed = [];
    const windowSize = 5;
    
    for (let i = 0; i < dataPoints.length; i++) {
        let sumX = 0, sumY = 0, count = 0;
        
        for (let j = Math.max(0, i - windowSize); j <= Math.min(dataPoints.length - 1, i + windowSize); j++) {
            sumX += dataPoints[j].x;
            sumY += dataPoints[j].y;
            count++;
        }
        
        smoothed.push({
            x: sumX / count,
            y: sumY / count
        });
    }
    
    return smoothed;
}

// Interactive Lab
function initializeInteractiveLab() {
    interactiveCanvas = document.getElementById('interactive-canvas');
    if (interactiveCanvas) {
        interactiveCtx = interactiveCanvas.getContext('2d');
        drawInteractiveLab();
    }
}

function drawInteractiveLab() {
    const width = interactiveCanvas.width;
    const height = interactiveCanvas.height;
    const padding = 60;
    
    interactiveCtx.clearRect(0, 0, width, height);
    
    // Draw background
    interactiveCtx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    interactiveCtx.fillRect(0, 0, width, height);
    
    // Draw grid
    interactiveCtx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    interactiveCtx.lineWidth = 1;
    
    for (let i = 1; i < 6; i++) {
        const x = padding + (i / 6) * (width - 2 * padding);
        interactiveCtx.beginPath();
        interactiveCtx.moveTo(x, padding);
        interactiveCtx.lineTo(x, height - padding);
        interactiveCtx.stroke();
        
        const y = padding + (i / 6) * (height - 2 * padding);
        interactiveCtx.beginPath();
        interactiveCtx.moveTo(padding, y);
        interactiveCtx.lineTo(width - padding, y);
        interactiveCtx.stroke();
    }
    
    // Draw axes
    interactiveCtx.strokeStyle = '#ffffff';
    interactiveCtx.lineWidth = 2;
    interactiveCtx.beginPath();
    interactiveCtx.moveTo(padding, height - padding);
    interactiveCtx.lineTo(width - padding, height - padding);
    interactiveCtx.moveTo(padding, height - padding);
    interactiveCtx.lineTo(padding, padding);
    interactiveCtx.stroke();
    
    // Generate and draw data based on current state
    const dataPoints = generateInteractiveData(300, width - 2 * padding, height - 2 * padding, padding);
    
    if (labState === 'raw') {
        drawRawData(dataPoints);
    } else if (labState === 'fitted') {
        drawRawData(dataPoints);
        drawFittedCurve(dataPoints);
    } else if (labState === 'analyzed') {
        drawRawData(dataPoints);
        drawFittedCurve(dataPoints);
        drawAnalysisAnnotations(dataPoints);
    }
    
    // Draw labels
    interactiveCtx.fillStyle = '#ffffff';
    interactiveCtx.font = '16px Inter';
    interactiveCtx.textAlign = 'center';
    interactiveCtx.fillText('Time (hours)', width / 2, height - 15);
    
    interactiveCtx.save();
    interactiveCtx.translate(25, height / 2);
    interactiveCtx.rotate(-Math.PI / 2);
    interactiveCtx.fillText('Relative Brightness', 0, 0);
    interactiveCtx.restore();
    
    // Draw title
    interactiveCtx.font = '18px Inter';
    interactiveCtx.fillText('Telescope Data Analysis', width / 2, 30);
}

function generateInteractiveData(numPoints, graphWidth, graphHeight, padding) {
    const points = [];
    const baselineY = padding + graphHeight * 0.25;
    const transitDepth = graphHeight * 0.12;
    const transitStart = 0.4;
    const transitEnd = 0.6;
    const noiseLevel = labState === 'raw' ? 8 : 3;
    
    for (let i = 0; i < numPoints; i++) {
        const x = padding + (i / (numPoints - 1)) * graphWidth;
        const phase = i / (numPoints - 1);
        
        let y = baselineY;
        
        // Create transit dip
        if (phase >= transitStart && phase <= transitEnd) {
            const transitPhase = (phase - transitStart) / (transitEnd - transitStart);
            const dipAmount = Math.sin(transitPhase * Math.PI) * transitDepth;
            y = baselineY + dipAmount;
        }
        
        // Add noise
        y += (Math.random() - 0.5) * noiseLevel;
        
        points.push({ x, y, phase, baseline: baselineY });
    }
    
    return points;
}

function drawRawData(dataPoints) {
    interactiveCtx.fillStyle = labState === 'raw' ? '#a0aec0' : 'rgba(160, 174, 192, 0.6)';
    
    dataPoints.forEach(point => {
        interactiveCtx.beginPath();
        interactiveCtx.arc(point.x, point.y, 1.5, 0, Math.PI * 2);
        interactiveCtx.fill();
    });
}

function drawFittedCurve(dataPoints) {
    const smoothPoints = generateSmoothCurve(dataPoints);
    
    interactiveCtx.strokeStyle = '#48bb78';
    interactiveCtx.lineWidth = 3;
    interactiveCtx.beginPath();
    
    smoothPoints.forEach((point, index) => {
        if (index === 0) {
            interactiveCtx.moveTo(point.x, point.y);
        } else {
            interactiveCtx.lineTo(point.x, point.y);
        }
    });
    
    interactiveCtx.stroke();
}

function drawAnalysisAnnotations(dataPoints) {
    const width = interactiveCanvas.width;
    const height = interactiveCanvas.height;
    const padding = 60;
    
    // Draw transit region highlight
    const transitStart = padding + 0.4 * (width - 2 * padding);
    const transitEnd = padding + 0.6 * (width - 2 * padding);
    
    interactiveCtx.fillStyle = 'rgba(237, 137, 54, 0.2)';
    interactiveCtx.fillRect(transitStart, padding, transitEnd - transitStart, height - 2 * padding);
    
    // Draw baseline line
    const baselineY = padding + (height - 2 * padding) * 0.25;
    interactiveCtx.strokeStyle = '#667eea';
    interactiveCtx.lineWidth = 2;
    interactiveCtx.setLineDash([5, 5]);
    interactiveCtx.beginPath();
    interactiveCtx.moveTo(padding, baselineY);
    interactiveCtx.lineTo(width - padding, baselineY);
    interactiveCtx.stroke();
    interactiveCtx.setLineDash([]);
    
    // Add annotation text
    interactiveCtx.fillStyle = '#ed8936';
    interactiveCtx.font = '14px Inter';
    interactiveCtx.textAlign = 'center';
    interactiveCtx.fillText('Transit Event', (transitStart + transitEnd) / 2, padding - 10);
}

// Event Listeners
function setupEventListeners() {
    // Begin hunt button
    const beginHuntBtn = document.getElementById('begin-hunt-btn');
    if (beginHuntBtn) {
        beginHuntBtn.addEventListener('click', () => {
            document.getElementById('method').scrollIntoView({ behavior: 'smooth' });
        });
    }
    
    // Fit data button
    const fitDataBtn = document.getElementById('fit-data-btn');
    if (fitDataBtn) {
        fitDataBtn.addEventListener('click', handleFitData);
    }
    
    // Discovery cards hover
    const discoveryCards = document.querySelectorAll('.discovery-card');
    discoveryCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            if (labState === 'analyzed') {
                card.style.transform = 'translateY(-10px) scale(1.02)';
            }
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
        
        card.addEventListener('click', () => {
            if (labState === 'analyzed') {
                showDiscoveryConfirmation();
            }
        });
    });
}

function handleFitData() {
    const fitDataBtn = document.getElementById('fit-data-btn');
    const progressSteps = document.querySelectorAll('.step');
    const discoveryCards = document.querySelector('.discovery-cards');
    
    if (labState === 'raw') {
        // Animate to fitted state
        labState = 'fitted';
        fitDataBtn.textContent = '🔍 Analyze Results';
        fitDataBtn.innerHTML = '<i class="fas fa-search"></i> Analyze Results';
        
        // Update progress indicator
        progressSteps[0].classList.remove('active');
        progressSteps[1].classList.add('active');
        
        // Animate the curve fitting
        animateCurveFitting();
        
    } else if (labState === 'fitted') {
        // Animate to analyzed state
        labState = 'analyzed';
        fitDataBtn.disabled = true;
        fitDataBtn.innerHTML = '<i class="fas fa-check"></i> Analysis Complete';
        
        // Update progress indicator
        progressSteps[1].classList.remove('active');
        progressSteps[2].classList.add('active');
        
        // Show discovery cards
        setTimeout(() => {
            discoveryCards.classList.add('show');
        }, 500);
        
        // Redraw with analysis
        drawInteractiveLab();
    }
}

function animateCurveFitting() {
    let progress = 0;
    const duration = 2000; // 2 seconds
    const startTime = Date.now();
    
    function animate() {
        const elapsed = Date.now() - startTime;
        progress = Math.min(elapsed / duration, 1);
        
        // Redraw with partial fitting
        drawInteractiveLab();
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    }
    
    animate();
}

function showDiscoveryConfirmation() {
    const confirmationPopup = document.getElementById('confirmation-popup');
    confirmationPopup.classList.add('show');
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        confirmationPopup.classList.remove('show');
    }, 5000);
    
    // Click to close
    confirmationPopup.addEventListener('click', () => {
        confirmationPopup.classList.remove('show');
    });
}

// Scroll Animations
function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                
                // Trigger specific animations based on section
                if (entry.target.id === 'method') {
                    setTimeout(() => {
                        drawMethodLightCurve();
                    }, 500);
                } else if (entry.target.id === 'data') {
                    setTimeout(() => {
                        drawDetailedLightCurve();
                    }, 500);
                } else if (entry.target.id === 'interactive-lab') {
                    setTimeout(() => {
                        drawInteractiveLab();
                        // Reset lab state when scrolling back
                        if (labState !== 'raw') {
                            resetLabState();
                        }
                    }, 500);
                }
            }
        });
    }, observerOptions);
    
    // Observe all sections
    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(50px)';
        section.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        observer.observe(section);
    });
    
    // Hero section should be visible immediately
    const heroSection = document.getElementById('hero');
    if (heroSection) {
        heroSection.style.opacity = '1';
        heroSection.style.transform = 'translateY(0)';
    }
}

function resetLabState() {
    labState = 'raw';
    const fitDataBtn = document.getElementById('fit-data-btn');
    const progressSteps = document.querySelectorAll('.step');
    const discoveryCards = document.querySelector('.discovery-cards');
    
    if (fitDataBtn) {
        fitDataBtn.disabled = false;
        fitDataBtn.innerHTML = '<i class="fas fa-chart-line"></i> Fit the Data Model';
    }
    
    // Reset progress indicator
    progressSteps.forEach((step, index) => {
        if (index === 0) {
            step.classList.add('active');
        } else {
            step.classList.remove('active');
        }
    });
    
    // Hide discovery cards
    if (discoveryCards) {
        discoveryCards.classList.remove('show');
    }
}

// Utility Functions
function lerp(start, end, factor) {
    return start + (end - start) * factor;
}

function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
}

// Handle window resize
window.addEventListener('resize', () => {
    if (starfieldCanvas) {
        resizeStarfield();
        createStars();
    }
});

// Clean up on page unload
window.addEventListener('beforeunload', () => {
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
});