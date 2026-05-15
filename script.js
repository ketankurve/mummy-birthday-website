document.addEventListener("DOMContentLoaded", () => {
    // Register GSAP ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);

    // --- Custom Cursor ---
    const cursor = document.querySelector('.cursor');
    const follower = document.querySelector('.cursor-follower');
    
    let posX = 0, posY = 0, mouseX = 0, mouseY = 0;

    gsap.to({}, 0.016, {
        repeat: -1,
        onRepeat: function() {
            posX += (mouseX - posX) / 9;
            posY += (mouseY - posY) / 9;
            gsap.set(follower, { css: { left: posX, top: posY }});
            gsap.set(cursor, { css: { left: mouseX, top: mouseY }});
        }
    });

    document.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // Add hover effect to buttons and links
    const interactables = document.querySelectorAll('button, a, .gallery-item');
    interactables.forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });

    // --- Background Audio ---
    const musicBtn = document.getElementById('music-toggle');
    const bgMusic = document.getElementById('bg-music');
    const musicIcon = musicBtn.querySelector('.icon');
    let isPlaying = false;

    // Set initial volume
    bgMusic.volume = 0.4;

    musicBtn.addEventListener('click', () => {
        if (isPlaying) {
            bgMusic.pause();
            musicIcon.textContent = '🔇';
        } else {
            bgMusic.play().catch(e => console.log("Audio play failed:", e));
            musicIcon.textContent = '🔊';
        }
        isPlaying = !isPlaying;
    });

    // Auto-play attempt on first interaction
    document.body.addEventListener('click', () => {
        if (!isPlaying) {
            bgMusic.play().then(() => {
                isPlaying = true;
                musicIcon.textContent = '🔊';
            }).catch(() => {});
        }
    }, { once: true });

    // --- Pause BG Music if Custom Song Plays ---
    const myAudioFile = document.getElementById('my-audio-file');
    const audioCard = document.querySelector('.audio-card');
    if (myAudioFile) {
        myAudioFile.addEventListener('play', () => {
            if (audioCard) audioCard.classList.add('playing');
            if (isPlaying) {
                bgMusic.pause();
                musicIcon.textContent = '🔇';
                isPlaying = false;
            }
        });
        
        myAudioFile.addEventListener('pause', () => {
            if (audioCard) audioCard.classList.remove('playing');
        });
        
        myAudioFile.addEventListener('ended', () => {
            if (audioCard) audioCard.classList.remove('playing');
        });
    }

    // --- Background Particles (Canvas) ---
    const canvas = document.getElementById('particles');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let particlesArray = [];
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 3 + 1;
            this.speedX = Math.random() * 1 - 0.5;
            this.speedY = Math.random() * 1 - 0.5;
            this.color = `rgba(255, 192, 203, ${Math.random() * 0.5 + 0.1})`; // Soft pink
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.size > 0.2) this.size -= 0.01;
            if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
            if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
        }
        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    function initParticles() {
        particlesArray = [];
        let numberOfParticles = (canvas.width * canvas.height) / 9000;
        for (let i = 0; i < numberOfParticles; i++) {
            particlesArray.push(new Particle());
        }
    }
    
    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
            particlesArray[i].draw();
        }
        requestAnimationFrame(animateParticles);
    }
    initParticles();
    animateParticles();

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        initParticles();
    });

    // --- GSAP Animations ---

    // 1. Hero Entrance
    gsap.to('.hero-content', {
        y: 0,
        opacity: 1,
        duration: 1.5,
        ease: "power3.out",
        delay: 0.5
    });

    // Start Button Smooth Scroll
    document.getElementById('start-btn').addEventListener('click', () => {
        document.getElementById('letter').scrollIntoView({ behavior: 'smooth' });
    });

    // 2. Love Letter Typewriter Effect
    const letterSource = document.getElementById('letter-source').innerText.trim();
    const typewriterElement = document.getElementById('typewriter-text');
    let i = 0;
    let typeWriterStarted = false;

    function typeWriter() {
        if (i < letterSource.length) {
            typewriterElement.innerHTML += letterSource.charAt(i);
            i++;
            setTimeout(typeWriter, 40); // typing speed
        }
    }

    ScrollTrigger.create({
        trigger: "#letter",
        start: "top 60%",
        onEnter: () => {
            if (!typeWriterStarted) {
                typeWriterStarted = true;
                typeWriter();
            }
        }
    });

    // 3. Timeline Animations
    const timelineItems = gsap.utils.toArray('.timeline-item');
    timelineItems.forEach((item, i) => {
        const direction = item.classList.contains('left') ? -50 : 50;
        gsap.fromTo(item, 
            { x: direction, opacity: 0 },
            { 
                x: 0, 
                opacity: 1, 
                duration: 1, 
                ease: "power2.out",
                scrollTrigger: {
                    trigger: item,
                    start: "top 80%"
                }
            }
        );
    });

    // 4. Reasons Stagger Animation
    gsap.fromTo('.reason-card', 
        { y: 50, opacity: 0 },
        {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.15,
            ease: "back.out(1.7)",
            scrollTrigger: {
                trigger: ".reasons-grid",
                start: "top 75%"
            }
        }
    );

    // 5. Final Surprise
    const surpriseBtn = document.getElementById('surprise-btn');
    const finalMessage = document.getElementById('final-message');

    surpriseBtn.addEventListener('click', () => {
        // Fire Confetti
        var duration = 3000;
        var end = Date.now() + duration;

        (function frame() {
            confetti({
                particleCount: 5,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: ['#ffc0cb', '#d4af37', '#ffffff']
            });
            confetti({
                particleCount: 5,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: ['#ffc0cb', '#d4af37', '#ffffff']
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        }());

        // Hide button, show message
        gsap.to(surpriseBtn, { opacity: 0, duration: 0.5, onComplete: () => surpriseBtn.style.display = 'none' });
        
        finalMessage.classList.remove('hidden');
        gsap.fromTo(finalMessage, 
            { scale: 0.5, opacity: 0 }, 
            { scale: 1, opacity: 1, duration: 1.5, ease: "elastic.out(1, 0.5)", delay: 0.5 }
        );

        // Turn up volume emotionally
        if (isPlaying) {
            gsap.to(bgMusic, { volume: 0.8, duration: 2 });
        }
    });
});

// --- Coupon Logic ---
window.redeemCoupon = function(element) {
    if (!element.classList.contains('redeemed')) {
        element.classList.add('redeemed');
        element.querySelector('.status').textContent = 'वापरले ✅';
        // Small confetti
        confetti({
            particleCount: 30,
            spread: 40,
            origin: { 
                x: (element.getBoundingClientRect().left + (element.offsetWidth/2)) / window.innerWidth,
                y: (element.getBoundingClientRect().top + (element.offsetHeight/2)) / window.innerHeight 
            }
        });
    }
};

// --- Virtual Cake Logic ---
let candlesBlown = 0;
let isCakeSliced = false;

window.blowCandle = function(element, event) {
    if (event) event.stopPropagation(); // Prevent cake click
    if (!element.classList.contains('blown-out')) {
        element.classList.add('blown-out');
        candlesBlown++;
        
        if (candlesBlown === 3) {
            // All candles blown out!
            setTimeout(() => {
                confetti({
                    particleCount: 150,
                    spread: 80,
                    origin: { y: 0.6 }
                });
                const subtitle = document.querySelector('#cake-section .subtitle');
                if (subtitle) {
                    subtitle.innerHTML = "येऽऽऽ! मेणबत्त्या विझल्या! 🎉<br>आता केक कापण्यासाठी त्यावर क्लिक करा!";
                    subtitle.style.color = "#d4af37";
                    subtitle.style.fontWeight = "bold";
                    subtitle.style.fontSize = "1.5rem";
                }
            }, 500);
        }
    }
};

window.sliceCake = function() {
    if (candlesBlown < 3) {
        // Remind to blow candles first by a little shake
        const cake = document.getElementById('the-cake');
        gsap.to(cake, { x: 10, yoyo: true, repeat: 3, duration: 0.1 });
        return;
    }
    
    if (candlesBlown >= 3 && !isCakeSliced) {
        isCakeSliced = true;
        const cake = document.getElementById('the-cake');
        cake.classList.add('sliced');
        
        // more confetti for slicing
        setTimeout(() => {
            confetti({
                particleCount: 100,
                spread: 100,
                origin: { y: 0.6 },
                colors: ['#ffc0cb', '#ff6b6b', '#ffffff']
            });
            const subtitle = document.querySelector('#cake-section .subtitle');
            if (subtitle) {
                subtitle.innerHTML = "केक कापला गेला! 🍰 सर्वांनी घ्या!";
            }
        }, 800);
    }
};