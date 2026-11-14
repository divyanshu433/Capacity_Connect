// public/js/main.js
// Client-side JavaScript for Theme Switching & Interactive Robot Cursor Tracking

document.addEventListener('DOMContentLoaded', () => {
    // --------------------------------------------------------------------
    // 1. Theme Toggle (Dark / Light Mode)
    // --------------------------------------------------------------------
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const themeIcon = document.getElementById('themeIcon');
    const htmlElement = document.documentElement;

    function updateIcon(theme) {
        if (!themeIcon) return;
        if (theme === 'dark') {
            themeIcon.className = 'bi bi-sun-fill text-warning';
            themeToggleBtn.setAttribute('title', 'Switch to Light Mode');
        } else {
            themeIcon.className = 'bi bi-moon-stars-fill text-primary';
            themeToggleBtn.setAttribute('title', 'Switch to Dark Mode');
        }
    }

    const currentTheme = htmlElement.getAttribute('data-bs-theme') || 'dark';
    updateIcon(currentTheme);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const activeTheme = htmlElement.getAttribute('data-bs-theme');
            const targetTheme = activeTheme === 'dark' ? 'light' : 'dark';

            htmlElement.setAttribute('data-bs-theme', targetTheme);
            localStorage.setItem('capacity_connect_theme', targetTheme);
            updateIcon(targetTheme);
        });
    }

    // --------------------------------------------------------------------
    // 2. Interactive Robot: Eyes & Head Follow Mouse Cursor
    // --------------------------------------------------------------------
    const robotWrapper = document.getElementById('interactiveRobot');
    const robotHead = document.getElementById('robotHead');
    const leftPupil = document.getElementById('robotPupilLeft');
    const rightPupil = document.getElementById('robotPupilRight');
    const speechBubble = document.getElementById('robotSpeechBubble');

    if (robotWrapper && robotHead && leftPupil && rightPupil) {
        let isHovered = false;

        // Friendly quotes on click
        const funPhrases = [
            "I'm watching your cursor! 👀",
            "Welcome to Capacity Connect! 🚀",
            "Ready to learn something new? 📚",
            "Trainers + Students = Success! 💡",
            "Click a course to begin! 🎓",
            "Nice to meet you! 🤖"
        ];
        let phraseIndex = 0;

        robotWrapper.addEventListener('click', () => {
            phraseIndex = (phraseIndex + 1) % funPhrases.length;
            if (speechBubble) {
                speechBubble.textContent = funPhrases[phraseIndex];
                speechBubble.style.transform = 'translateX(-50%) scale(1.1)';
                setTimeout(() => {
                    speechBubble.style.transform = 'translateX(-50%) scale(1)';
                }, 150);
            }
        });

        // Mouse movement tracker
        window.addEventListener('mousemove', (e) => {
            const rect = robotWrapper.getBoundingClientRect();
            // Center point of robot's head
            const robotCenterX = rect.left + rect.width / 2;
            const robotCenterY = rect.top + (rect.height * 0.4);

            const deltaX = e.clientX - robotCenterX;
            const deltaY = e.clientY - robotCenterY;
            const distance = Math.hypot(deltaX, deltaY);
            const angle = Math.atan2(deltaY, deltaX);

            // Pupil tracking constraint (maximum 6px offset so pupils stay inside the eyes)
            const maxPupilRadius = 6.5;
            const pupilDistance = Math.min(distance / 25, maxPupilRadius);
            const pupilX = Math.cos(angle) * pupilDistance;
            const pupilY = Math.sin(angle) * pupilDistance;

            leftPupil.style.transform = `translate(${pupilX}px, ${pupilY}px)`;
            rightPupil.style.transform = `translate(${pupilX}px, ${pupilY}px)`;

            // Head 3D tilt tracking constraint (max 14 degrees)
            const maxTilt = 14;
            const tiltX = Math.max(-maxTilt, Math.min(maxTilt, (deltaY / window.innerHeight) * 22));
            const tiltY = Math.max(-maxTilt, Math.min(maxTilt, -(deltaX / window.innerWidth) * 26));

            robotHead.style.transform = `perspective(450px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
        });

        // Reset to center smoothly when mouse leaves the window
        window.addEventListener('mouseleave', () => {
            if (leftPupil) leftPupil.style.transform = 'translate(0px, 0px)';
            if (rightPupil) rightPupil.style.transform = 'translate(0px, 0px)';
            if (robotHead) robotHead.style.transform = 'perspective(450px) rotateX(0deg) rotateY(0deg)';
        });
    }
});
