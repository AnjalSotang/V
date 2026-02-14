// State Management
const state = {
    envelopeOpened: false,
    messageRevealed: false,
    soundEnabled: true,
    reducedMotion: false,
    currentLine: 0,
    easterEggShown: false,
    kneelingSceneShown: false,
    musicPlaying: false
};

// DOM Elements
const introScreen = document.getElementById('introScreen');
const envelope = document.getElementById('envelope');
const envelopeFlap = document.getElementById('envelopeFlap');
const envelopeContainer = document.getElementById('envelopeContainer');
const letterContainer = document.getElementById('letterContainer');
const letterCard = document.getElementById('letterCard');
const letterContent = document.getElementById('letterContent');
const letterLines = document.querySelectorAll('.letter-line');
const waxSeal = document.getElementById('waxSeal');
const easterEgg = document.getElementById('easterEgg');
const soundToggle = document.getElementById('soundToggle');
const particlesContainer = document.querySelector('.particles-container');
const kneelingScene = document.getElementById('kneelingScene');
const backgroundMusicElement = document.getElementById('backgroundMusic'); // Optional real audio

// Audio Context
let audioContext = null;
let masterGain = null;

// Parallax
let mouseX = 0;
let mouseY = 0;
let deviceBeta = 0;
let deviceGamma = 0;

// Message text (for typewriter)
const messageText = [
    "You are amazing, Dallu.",
    "",
    "Thank you for everything — from the day we met until right now, and every single day in between.",
    "I still can't believe I get to love you… and honestly, I don't think I'll ever stop.",
    "",
    "Even from far away, you feel like home to me.",
    "I miss you in the quiet moments, in the random little things, in the way my day feels incomplete without you.",
    "",
    "One day, I want to see our child with your eyes and your heart — kind, beautiful, and full of love.",
    "Because you're not just someone I love… you're my person.",
    "The one I choose, again and again.",
    "",
    "Thank you for loving me, for being patient, for staying, for trying — for being you.",
    "",
    "And hey… call me anytime.",
    "Even if it's just to hear my voice.",
    "",
    "Always yours,",
    "Anjal 💘"
];

// Initialize
function init() {
    // Check reduced motion preference
    state.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Load sound preference
    const savedSoundPref = localStorage.getItem('valentineSoundEnabled');
    if (savedSoundPref !== null) {
        state.soundEnabled = savedSoundPref === 'true';
        updateSoundToggle();
    }

    // Initialize audio context
    initAudio();

    // Set up event listeners
    setupEventListeners();

    // Set up parallax
    setupParallax();

    // Create additional particles dynamically
    createParticles();

    // Set ARIA attributes
    letterContainer.setAttribute('aria-hidden', 'true');
    easterEgg.setAttribute('aria-hidden', 'true');
    kneelingScene.setAttribute('aria-hidden', 'true');
}

// Initialize Audio
function initAudio() {
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        masterGain = audioContext.createGain();
        masterGain.connect(audioContext.destination);
        masterGain.gain.value = state.soundEnabled ? 0.3 : 0;
        
        // Try to use HTML audio element if available (better for real music)
        if (backgroundMusicElement) {
            backgroundAudio = backgroundMusicElement;
            useRealAudio = true;
            backgroundAudio.volume = 0.4;
            backgroundAudio.loop = true;
            backgroundAudio.addEventListener('error', () => {
                console.log('Audio file not found, using synthesized version');
                useRealAudio = false;
            });
        }
        // Alternative: Use Audio object directly
        // Uncomment below and add your audio file to enable:
        /*
        backgroundAudio = new Audio('all-of-me.mp3');
        backgroundAudio.preload = 'auto';
        backgroundAudio.loop = true;
        backgroundAudio.volume = 0.4;
        useRealAudio = true;
        backgroundAudio.addEventListener('error', () => {
            console.log('Audio file not found, using synthesized version');
            useRealAudio = false;
        });
        */
    } catch (e) {
        console.log('Audio not supported');
    }
}

// Play Sound
function playSound(type) {
    if (!audioContext || !state.soundEnabled) return;

    switch (type) {
        case 'open':
            // Soft pop with harmonics
            playChord([200, 300, 400], 0.2, 0.15);
            break;

        case 'sparkle':
            // Sparkle chime - ascending arpeggio
            const sparkleNotes = [800, 1000, 1200, 1400];
            sparkleNotes.forEach((freq, i) => {
                setTimeout(() => {
                    const osc = audioContext.createOscillator();
                    const gain = audioContext.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, audioContext.currentTime);
                    gain.gain.setValueAtTime(0.1, audioContext.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
                    osc.connect(gain);
                    gain.connect(masterGain);
                    osc.start();
                    osc.stop(audioContext.currentTime + 0.2);
                }, i * 50);
            });
            break;

        case 'warm':
            // Warm chord progression
            playChord([300, 400, 500], 0.15, 0.6);
            setTimeout(() => {
                playChord([350, 450, 550], 0.12, 0.5);
            }, 200);
            break;

        case 'heartbeat':
            // Gentle heartbeat
            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(150, audioContext.currentTime);
            gain.gain.setValueAtTime(0.08, audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            osc.connect(gain);
            gain.connect(masterGain);
            osc.start();
            osc.stop(audioContext.currentTime + 0.3);
            break;
    }
}

// Play Chord
function playChord(frequencies, initialGain, duration) {
    frequencies.forEach((freq, i) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(freq, audioContext.currentTime);
        gainNode.gain.setValueAtTime(initialGain * (1 - i * 0.1), audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
        
        oscillator.connect(gainNode);
        gainNode.connect(masterGain);
        oscillator.start();
        oscillator.stop(audioContext.currentTime + duration);
    });
}

// Setup Event Listeners
function setupEventListeners() {
    // Envelope open
    envelope.addEventListener('click', openEnvelope);
    envelope.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openEnvelope();
        }
    });

    // Letter card tap to skip reveal
    letterCard.addEventListener('click', skipRevealOnTap);

    // Wax seal easter egg
    waxSeal.addEventListener('click', handleEasterEgg);

    // Sound toggle
    soundToggle.addEventListener('click', toggleSound);

    // Keyboard support
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && state.envelopeOpened) {
            // Could add close functionality if needed
        }
    });
}

// Open Envelope
function openEnvelope() {
    if (state.envelopeOpened) return;
    state.envelopeOpened = true;

    // Play open sound
    playSound('open');

    // Dim background
    introScreen.classList.add('hidden');

    // Open flap
    envelopeFlap.classList.add('open');

    // Create heart particles
    createHeartParticles();

    // Magic pulse
    document.body.classList.add('magic-pulse');
    setTimeout(() => {
        document.body.classList.remove('magic-pulse');
    }, 400);

    // Show letter after delay
    setTimeout(() => {
        letterContainer.setAttribute('aria-hidden', 'false');
        letterContainer.classList.add('visible');
        playSound('sparkle');
        
        // Add gentle heartbeat sound
        setTimeout(() => {
            playSound('heartbeat');
        }, 500);
        
        revealMessage();
    }, 800);
}

// Create Heart Particles
function createHeartParticles() {
    if (state.reducedMotion) return;

    const heartEmojis = ['💖', '💕', '💗', '💓', '💝', '💘', '❤️', '🧡'];
    const heartCount = 20;
    
    for (let i = 0; i < heartCount; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            heart.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
            heart.style.position = 'fixed';
            const envelopeRect = envelopeContainer.getBoundingClientRect();
            heart.style.left = `${envelopeRect.left + envelopeRect.width / 2}px`;
            heart.style.top = `${envelopeRect.top + envelopeRect.height / 2}px`;
            heart.style.fontSize = `${1.5 + Math.random() * 1}rem`;
            heart.style.pointerEvents = 'none';
            heart.style.zIndex = '150';
            heart.style.opacity = '0';
            heart.style.transform = 'scale(0) translate(0, 0)';
            heart.style.transition = 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease';
            heart.style.filter = `drop-shadow(0 0 8px rgba(255, 182, 193, 0.8))`;

            document.body.appendChild(heart);

            // Pop out animation
            requestAnimationFrame(() => {
                heart.style.opacity = '0.9';
                heart.style.transform = 'scale(1.2) translate(0, -20px)';
            });

            setTimeout(() => {
                const angle = (Math.PI * 2 * i) / heartCount + (Math.random() - 0.5) * 0.5;
                const distance = 250 + Math.random() * 150;
                const x = Math.cos(angle) * distance;
                const y = -Math.sin(angle) * distance - 150;
                const rotation = angle * 180 / Math.PI + Math.random() * 360;

                heart.style.transition = 'all 2.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
                heart.style.transform = `translate(${x}px, ${y}px) scale(${0.3 + Math.random() * 0.3}) rotate(${rotation}deg)`;
                heart.style.opacity = '0';

                setTimeout(() => {
                    heart.remove();
                }, 2500);
            }, 150);
        }, i * 25);
    }

    // Create sparkle burst
    createSparkleBurst(envelopeContainer.getBoundingClientRect());
}

// Create Sparkle Burst
function createSparkleBurst(rect) {
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const sparkleCount = 12;

    for (let i = 0; i < sparkleCount; i++) {
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle-burst';
        sparkle.style.left = `${centerX}px`;
        sparkle.style.top = `${centerY}px`;
        
        const angle = (Math.PI * 2 * i) / sparkleCount;
        const distance = 80 + Math.random() * 40;
        const tx = Math.cos(angle) * distance;
        const ty = Math.sin(angle) * distance;
        
        sparkle.style.setProperty('--tx', `${tx}px`);
        sparkle.style.setProperty('--ty', `${ty}px`);
        
        document.body.appendChild(sparkle);
        
        setTimeout(() => {
            sparkle.remove();
        }, 1000);
    }
}

// Reveal Message
function revealMessage() {
    if (state.messageRevealed) return;

    if (state.reducedMotion) {
        // Instant reveal for reduced motion
        letterLines.forEach(line => {
            line.classList.add('visible');
        });
        state.messageRevealed = true;
        playSound('warm');
        
        // Show kneeling scene after a delay
        setTimeout(() => {
            showKneelingScene();
        }, 2000);
        
        return;
    }

    // Typewriter/fade reveal
    state.currentLine = 0;
    revealNextLine();
}

// Reveal Next Line
function revealNextLine() {
    if (state.currentLine >= letterLines.length) {
        state.messageRevealed = true;
        playSound('warm');
        
        // Show kneeling scene after a delay
        setTimeout(() => {
            showKneelingScene();
        }, 2000);
        
        return;
    }

    const line = letterLines[state.currentLine];
    const text = messageText[state.currentLine] || '';

    if (text.trim() === '') {
        // Empty line - just show it
        line.classList.add('visible');
        state.currentLine++;
        setTimeout(() => revealNextLine(), 200);
    } else {
        // Typewriter effect
        line.textContent = '';
        line.classList.add('visible');
        typeWriter(line, text, 0, () => {
            state.currentLine++;
            setTimeout(() => revealNextLine(), 400);
        });
    }
}

// Typewriter Effect
function typeWriter(element, text, index, callback) {
    if (index < text.length) {
        const char = text.charAt(index);
        element.textContent += char;
        
        // Add subtle sparkle on certain characters
        if ((char === '.' || char === '…' || char === '!') && Math.random() > 0.7) {
            createMiniSparkle(element);
        }
        
        // Variable speed for more natural feel
        const delay = char === ' ' ? 15 : char === ',' ? 40 : char === '.' ? 60 : 25;
        
        setTimeout(() => {
            typeWriter(element, text, index + 1, callback);
        }, delay);
    } else {
        if (callback) callback();
    }
}

// Create Mini Sparkle
function createMiniSparkle(element) {
    const rect = element.getBoundingClientRect();
    const sparkle = document.createElement('span');
    sparkle.textContent = '✨';
    sparkle.style.position = 'absolute';
    sparkle.style.left = `${rect.right - 20}px`;
    sparkle.style.top = `${rect.top}px`;
    sparkle.style.fontSize = '0.8rem';
    sparkle.style.pointerEvents = 'none';
    sparkle.style.zIndex = '300';
    sparkle.style.opacity = '0.8';
    sparkle.style.animation = 'sparkleBurst 1s ease-out forwards';
    sparkle.style.setProperty('--tx', `${(Math.random() - 0.5) * 30}px`);
    sparkle.style.setProperty('--ty', `${(Math.random() - 0.5) * 30}px`);
    
    document.body.appendChild(sparkle);
    
    setTimeout(() => {
        sparkle.remove();
    }, 1000);
}

// Skip Reveal on Tap
function skipRevealOnTap() {
    if (!state.messageRevealed) {
        // Stop typewriter and show all
        letterLines.forEach((line, index) => {
            if (!line.classList.contains('visible')) {
                line.classList.add('visible');
                if (messageText[index]) {
                    line.textContent = messageText[index];
                }
            }
        });
        state.messageRevealed = true;
        playSound('warm');
        
        // Show kneeling scene after a delay
        setTimeout(() => {
            showKneelingScene();
        }, 2000);
    }
}

// Handle Easter Egg
function handleEasterEgg(e) {
    e.stopPropagation();
    
    if (!state.messageRevealed) {
        // If message not revealed, open envelope
        if (!state.envelopeOpened) {
            openEnvelope();
        }
        return;
    }

    // Show easter egg
    if (!state.easterEggShown) {
        easterEgg.setAttribute('aria-hidden', 'false');
        easterEgg.classList.add('visible');
        state.easterEggShown = true;
        playSound('sparkle');
        
        // Create extra sparkles around easter egg
        const rect = easterEgg.getBoundingClientRect();
        for (let i = 0; i < 8; i++) {
            setTimeout(() => {
                createSparkleBurst({
                    left: rect.left + rect.width / 2,
                    top: rect.top + rect.height / 2,
                    width: 0,
                    height: 0
                });
            }, i * 100);
        }

        // Hide after 6 seconds
        setTimeout(() => {
            easterEgg.classList.remove('visible');
            setTimeout(() => {
                easterEgg.setAttribute('aria-hidden', 'true');
            }, 500);
        }, 6000);
    }
}

// Toggle Sound
function toggleSound() {
    state.soundEnabled = !state.soundEnabled;
    localStorage.setItem('valentineSoundEnabled', state.soundEnabled.toString());
    updateSoundToggle();
    
    if (masterGain) {
        masterGain.gain.value = state.soundEnabled ? 0.3 : 0;
    }
    
    // Control real audio if available
    if (backgroundAudio) {
        backgroundAudio.volume = state.soundEnabled ? 0.4 : 0;
        if (!state.soundEnabled) {
            backgroundAudio.pause();
        } else if (state.kneelingSceneShown && !state.musicPlaying) {
            backgroundAudio.play().catch(() => {});
        }
    }
    
    // If music was playing and we're in kneeling scene, restart it
    if (state.soundEnabled && state.kneelingSceneShown && !state.musicPlaying) {
        playAllOfMe();
    } else if (!state.soundEnabled) {
        // Stop music if sound is disabled
        if (melodyTimeout) clearTimeout(melodyTimeout);
        if (harmonyTimeout) clearTimeout(harmonyTimeout);
        state.musicPlaying = false;
        if (backgroundAudio) {
            backgroundAudio.pause();
        }
    }
}

// Update Sound Toggle
function updateSoundToggle() {
    if (state.soundEnabled) {
        soundToggle.classList.remove('muted');
        soundToggle.querySelector('.sound-icon').textContent = '🔊';
    } else {
        soundToggle.classList.add('muted');
        soundToggle.querySelector('.sound-icon').textContent = '🔇';
    }
}

// Setup Parallax
function setupParallax() {
    if (state.reducedMotion) return;

    // Desktop: Mouse parallax
    if (window.innerWidth >= 768) {
        document.addEventListener('mousemove', handleMouseMove);
        
        // Envelope glow follow with enhanced effect
        let mouseLeaveTimeout;
        document.addEventListener('mousemove', (e) => {
            if (!state.envelopeOpened) {
                clearTimeout(mouseLeaveTimeout);
                const rect = envelopeContainer.getBoundingClientRect();
                const centerX = rect.left + rect.width / 2;
                const centerY = rect.top + rect.height / 2;
                const deltaX = (e.clientX - centerX) / window.innerWidth;
                const deltaY = (e.clientY - centerY) / window.innerHeight;
                const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
                const maxDistance = 0.3;
                const intensity = Math.min(distance / maxDistance, 1);
                
                envelopeContainer.style.transform = `
                    translate(${deltaX * 12}px, ${deltaY * 12}px) 
                    rotateY(${deltaX * 3}deg) 
                    rotateX(${-deltaY * 3}deg)
                    scale(${1 + intensity * 0.02})
                `;
                envelopeContainer.style.transition = 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
                
                // Add glow effect
                const glowIntensity = (1 - intensity) * 0.5;
                envelope.style.filter = `drop-shadow(0 0 ${20 + glowIntensity * 30}px rgba(255, 182, 193, ${0.4 + glowIntensity * 0.3}))`;
            }
        });
        
        // Reset envelope position when mouse leaves window
        document.addEventListener('mouseleave', () => {
            if (!state.envelopeOpened) {
                mouseLeaveTimeout = setTimeout(() => {
                    envelopeContainer.style.transform = 'translate(0, 0) rotateY(0deg) rotateX(0deg) scale(1)';
                    envelope.style.filter = '';
                }, 500);
            }
        });
    } else {
        // Mobile: Device orientation or touch
        if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
            // iOS 13+ - request permission
            envelope.addEventListener('click', requestDeviceOrientation);
        } else if (window.DeviceOrientationEvent) {
            window.addEventListener('deviceorientation', handleDeviceOrientation);
        }

        // Touch parallax fallback
        let touchStartX = 0;
        let touchStartY = 0;

        document.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        });

        document.addEventListener('touchmove', (e) => {
            if (!state.envelopeOpened) return;
            
            const deltaX = (e.touches[0].clientX - touchStartX) / window.innerWidth;
            const deltaY = (e.touches[0].clientY - touchStartY) / window.innerHeight;
            
            applyParallax(deltaX * 20, deltaY * 20);
        });
    }
}

// Request Device Orientation Permission
function requestDeviceOrientation() {
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission()
            .then(response => {
                if (response === 'granted') {
                    window.addEventListener('deviceorientation', handleDeviceOrientation);
                }
            })
            .catch(console.error);
    }
}

// Handle Device Orientation
function handleDeviceOrientation(e) {
    if (state.reducedMotion) return;
    
    deviceBeta = e.beta || 0; // -180 to 180
    deviceGamma = e.gamma || 0; // -90 to 90
    
    const deltaX = (deviceGamma / 90) * 15;
    const deltaY = (deviceBeta / 180) * 15;
    
    applyParallax(deltaX, deltaY);
}

// Handle Mouse Move
function handleMouseMove(e) {
    if (state.reducedMotion) return;
    
    mouseX = (e.clientX / window.innerWidth - 0.5) * 20;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 20;
    
    applyParallax(mouseX, mouseY);
}

// Apply Parallax
function applyParallax(x, y) {
    if (state.reducedMotion) return;
    
    // Apply to background particles
    const hearts = document.querySelectorAll('.heart-particle');
    hearts.forEach((heart, index) => {
        const intensity = 0.3 + (index % 3) * 0.2;
        heart.style.transform += ` translate(${x * intensity}px, ${y * intensity}px)`;
    });

    const bokehs = document.querySelectorAll('.bokeh');
    bokehs.forEach((bokeh, index) => {
        const intensity = 0.2 + (index % 2) * 0.15;
        bokeh.style.transform += ` translate(${x * intensity}px, ${y * intensity}px)`;
    });
}

// Create Additional Particles
function createParticles() {
    if (state.reducedMotion) return;

    const heartVariants = ['💖', '💕', '💗', '💓', '💝', '💘', '❤️'];
    
    // Add more hearts dynamically with variety
    for (let i = 0; i < 8; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            heart.className = 'heart-particle';
            heart.textContent = heartVariants[Math.floor(Math.random() * heartVariants.length)];
            heart.style.left = `${Math.random() * 100}%`;
            heart.style.animationDelay = `${Math.random() * 5}s`;
            heart.style.animationDuration = `${18 + Math.random() * 6}s`;
            heart.style.fontSize = `${1.2 + Math.random() * 0.8}rem`;
            particlesContainer.appendChild(heart);
        }, i * 400);
    }

    // Add floating glitter
    for (let i = 0; i < 10; i++) {
        setTimeout(() => {
            const glitter = document.createElement('div');
            glitter.className = 'glitter';
            glitter.style.left = `${Math.random() * 100}%`;
            glitter.style.top = `${Math.random() * 100}%`;
            glitter.style.animationDelay = `${Math.random() * 3}s`;
            glitter.style.width = `${3 + Math.random() * 3}px`;
            glitter.style.height = glitter.style.width;
            particlesContainer.appendChild(glitter);
        }, i * 300);
    }
}

// Show Kneeling Scene
function showKneelingScene() {
    if (state.kneelingSceneShown) return;
    state.kneelingSceneShown = true;
    
    // Hide letter container
    letterContainer.style.opacity = '0';
    setTimeout(() => {
        letterContainer.style.pointerEvents = 'none';
    }, 500);
    
    // Show kneeling scene
    kneelingScene.setAttribute('aria-hidden', 'false');
    kneelingScene.classList.add('visible');
    
    // Initialize person type (image, GIF, or Lottie)
    initializePersonDisplay();
    
    // Play "All of Me" melody
    if (state.soundEnabled) {
        playAllOfMe();
    }
}

// Initialize Person Display (supports image, GIF, or Lottie)
function initializePersonDisplay() {
    const personImage = document.getElementById('personImage');
    const personGif = document.getElementById('personGif');
    const lottieContainer = document.getElementById('lottie-container');
    const cssPerson = document.getElementById('cssPerson');
    
    // Option 1: Real Person Image
    if (personImage && personImage.complete) {
        cssPerson.style.display = 'none';
        personImage.style.display = 'block';
        personImage.style.animation = 'personEntrance 1.5s cubic-bezier(0.34, 1.56, 0.64, 1), personBreathe 3s ease-in-out infinite 1.5s';
        return;
    } else if (personImage) {
        // Wait for image to load
        personImage.onload = () => {
            cssPerson.style.display = 'none';
            personImage.style.display = 'block';
            personImage.style.animation = 'personEntrance 1.5s cubic-bezier(0.34, 1.56, 0.64, 1), personBreathe 3s ease-in-out infinite 1.5s';
        };
        return;
    }
    
    // Option 2: Animated GIF
    if (personGif && personGif.complete) {
        cssPerson.style.display = 'none';
        personGif.style.display = 'block';
        personGif.style.animation = 'personEntrance 1.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
        return;
    } else if (personGif) {
        personGif.onload = () => {
            cssPerson.style.display = 'none';
            personGif.style.display = 'block';
            personGif.style.animation = 'personEntrance 1.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
        };
        return;
    }
    
    // Option 3: Lottie Animation
    if (lottieContainer) {
        // Check if Lottie library is loaded
        if (typeof lottie !== 'undefined') {
            cssPerson.style.display = 'none';
            lottieContainer.style.display = 'block';
            
            // Load Lottie animation (uncomment and update path to your JSON file)
            /*
            lottie.loadAnimation({
                container: lottieContainer,
                renderer: 'svg',
                loop: true,
                autoplay: true,
                path: 'kneeling-person.json' // Your Lottie JSON file path
            });
            */
        } else {
            console.log('Lottie library not loaded. Using CSS person.');
        }
    }
    
    // Option 4: CSS-Drawn Person (default - always visible if no other option)
    if (cssPerson) {
        cssPerson.style.display = 'block';
    }
}

// Play "All of Me" by John Legend
let melodyTimeout = null;
let harmonyTimeout = null;
let backgroundAudio = null;
let useRealAudio = false; // Set to true if you add a real audio file

function playAllOfMe() {
    if (state.musicPlaying) return;
    state.musicPlaying = true;
    
    // Option 1: Try to play real audio file if available
    if (useRealAudio && backgroundAudio) {
        try {
            backgroundAudio.volume = state.soundEnabled ? 0.4 : 0;
            if (state.soundEnabled) {
                backgroundAudio.play().then(() => {
                    console.log('Playing real audio file');
                }).catch(e => {
                    console.log('Audio play failed, using synthesized version:', e);
                    playSynthesizedAllOfMe();
                });
            } else {
                playSynthesizedAllOfMe();
            }
            return;
        } catch (e) {
            console.log('Using synthesized version:', e);
            playSynthesizedAllOfMe();
        }
    } else {
        // Option 2: Enhanced synthesized version
        playSynthesizedAllOfMe();
    }
}

// Enhanced Synthesized "All of Me"
function playSynthesizedAllOfMe() {
    // "All of Me" melody - more complete version
    // "All of me, loves all of you"
    const notes = [
        { freq: 261.63, duration: 0.4, type: 'sine' }, // C4 - "All"
        { freq: 329.63, duration: 0.3, type: 'sine' }, // E4 - "of"
        { freq: 392.00, duration: 0.4, type: 'sine' }, // G4 - "me"
        { freq: 523.25, duration: 0.5, type: 'sine' }, // C5 - "loves"
        { freq: 493.88, duration: 0.3, type: 'sine' }, // B4
        { freq: 440.00, duration: 0.4, type: 'sine' }, // A4 - "all"
        { freq: 392.00, duration: 0.3, type: 'sine' }, // G4 - "of"
        { freq: 349.23, duration: 0.3, type: 'sine' }, // F4
        { freq: 329.63, duration: 0.4, type: 'sine' }, // E4 - "you"
        { freq: 293.66, duration: 0.3, type: 'sine' }, // D4
        { freq: 261.63, duration: 0.6, type: 'sine' }, // C4 - end
    ];
    
    let currentTime = audioContext.currentTime;
    let noteIndex = 0;
    let loopCount = 0;
    
    function playNextNote() {
        if (!state.soundEnabled || !state.kneelingSceneShown) {
            state.musicPlaying = false;
            return;
        }
        
        if (noteIndex >= notes.length) {
            // Loop the melody
            loopCount++;
            if (loopCount >= 3) {
                noteIndex = 0;
                loopCount = 0;
                currentTime += 1.0;
            } else {
                noteIndex = 0;
                currentTime += 0.5;
            }
        }
        
        const note = notes[noteIndex];
        
        // Create richer sound with multiple oscillators
        const osc1 = audioContext.createOscillator();
        const osc2 = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        const filter = audioContext.createBiquadFilter();
        
        // Main oscillator
        osc1.type = note.type || 'sine';
        osc1.frequency.setValueAtTime(note.freq, currentTime);
        
        // Add subtle harmonic for warmth
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(note.freq * 2, currentTime);
        
        // Low-pass filter for smoother sound
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2000, currentTime);
        filter.Q.setValueAtTime(1, currentTime);
        
        // Envelope with smoother curves
        gainNode.gain.setValueAtTime(0, currentTime);
        gainNode.gain.linearRampToValueAtTime(0.15, currentTime + 0.1);
        gainNode.gain.linearRampToValueAtTime(0.15, currentTime + note.duration - 0.15);
        gainNode.gain.exponentialRampToValueAtTime(0.001, currentTime + note.duration);
        
        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(masterGain);
        
        osc1.start(currentTime);
        osc2.start(currentTime);
        osc1.stop(currentTime + note.duration);
        osc2.stop(currentTime + note.duration);
        
        noteIndex++;
        currentTime += note.duration + 0.05;
        
        melodyTimeout = setTimeout(playNextNote, (note.duration + 0.05) * 1000);
    }
    
    playNextNote();
    
    // Add harmony after first phrase
    setTimeout(() => {
        if (state.soundEnabled && state.kneelingSceneShown) {
            playHarmony();
        }
    }, 3500);
}

// Play Harmony
function playHarmony() {
    if (!state.soundEnabled || !state.kneelingSceneShown) return;
    
    // Lower octave harmony - chord progression
    const harmonyNotes = [
        { freq: 130.81, duration: 1.2 }, // C3
        { freq: 164.81, duration: 1.2 }, // E3
        { freq: 196.00, duration: 1.2 }, // G3
        { freq: 130.81, duration: 1.2 }, // C3
    ];
    
    let currentTime = audioContext.currentTime + 0.5;
    let noteIndex = 0;
    let loopCount = 0;
    
    function playNextHarmony() {
        if (!state.soundEnabled || !state.kneelingSceneShown) {
            return;
        }
        
        if (noteIndex >= harmonyNotes.length) {
            loopCount++;
            if (loopCount >= 2) {
                noteIndex = 0;
                loopCount = 0;
                currentTime += 1.5;
            } else {
                noteIndex = 0;
                currentTime += 0.8;
            }
        }
        
        const note = harmonyNotes[noteIndex];
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.type = 'triangle'; // Softer for harmony
        oscillator.frequency.setValueAtTime(note.freq, currentTime);
        
        gainNode.gain.setValueAtTime(0, currentTime);
        gainNode.gain.linearRampToValueAtTime(0.1, currentTime + 0.15);
        gainNode.gain.linearRampToValueAtTime(0.1, currentTime + note.duration - 0.15);
        gainNode.gain.linearRampToValueAtTime(0, currentTime + note.duration);
        
        oscillator.connect(gainNode);
        gainNode.connect(masterGain);
        
        oscillator.start(currentTime);
        oscillator.stop(currentTime + note.duration);
        
        noteIndex++;
        currentTime += note.duration + 0.2;
        
        harmonyTimeout = setTimeout(playNextHarmony, (note.duration + 0.2) * 1000);
    }
    
    playNextHarmony();
}

// Initialize on load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}