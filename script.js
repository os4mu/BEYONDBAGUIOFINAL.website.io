document.addEventListener('DOMContentLoaded', function() {
    let isClicking = false; 
    const cards = document.querySelectorAll('.destination-card');

    cards.forEach(card => {
        card.addEventListener('click', function() {
            const isEnlarged = this.classList.contains('card-enlarged');
            cards.forEach(c => c.classList.remove('card-enlarged'));
            if (!isEnlarged) {
                this.classList.add('card-enlarged');
            }
        });

        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });

    const config = {
        particleCount: 12, 
        animationTime: 600,
        colors: ['var(--color-particle-1)', 'var(--color-particle-2)', 'var(--color-particle-3)']
    };

    const container = document.getElementById('gooey-nav');
    const navLinks = container.querySelectorAll('.nav-link');
    const filterEl = container.querySelector('.effect.filter');
    const textEl = container.querySelector('.effect.text');
    
    const noise = (n) => n / 2 - Math.random() * n;
    
    const getXY = (distance, pointIndex, totalPoints) => {
        const angle = ((360 + noise(8)) / totalPoints) * pointIndex * (Math.PI / 180);
        return [distance * Math.cos(angle), distance * Math.sin(angle)];
    };

    const makeParticles = (element) => {
        const distances = [90, 10]; 
        for (let i = 0; i < config.particleCount; i++) {
            const t = config.animationTime * 2 + noise(300 * 2);
            const colorVar = config.colors[Math.floor(Math.random() * config.colors.length)];
            const start = getXY(distances[0], config.particleCount - i, config.particleCount);
            const end = getXY(distances[1] + noise(7), config.particleCount - i, config.particleCount);
            const rotate = noise(10);
            
            const particle = document.createElement('span');
            const point = document.createElement('span');
            
            particle.classList.add('particle');
            point.classList.add('point');
            particle.style.setProperty('--start-x', `${start[0]}px`);
            particle.style.setProperty('--start-y', `${start[1]}px`);
            particle.style.setProperty('--end-x', `${end[0]}px`);
            particle.style.setProperty('--end-y', `${end[1]}px`);
            particle.style.setProperty('--time', `${t}ms`);
            particle.style.setProperty('--rotate', `${rotate}deg`);
            particle.style.setProperty('--scale', `${1 + noise(0.2)}`);
            
            point.style.background = colorVar; 

            particle.appendChild(point);
            element.appendChild(particle);

            setTimeout(() => { particle.remove(); }, t);
        }
    };

    const updatePos = (link) => {
        const rect = link.getBoundingClientRect();
        const parentRect = container.getBoundingClientRect();
        
        const style = {
            left: `${rect.left - parentRect.left}px`,
            top: `${rect.top - parentRect.top}px`,
            width: `${rect.width}px`,
            height: `${rect.height}px`
        };

        Object.assign(filterEl.style, style);
        Object.assign(textEl.style, style);
        textEl.innerText = link.innerText;
    };

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            isClicking = true;
            updatePos(e.target);
            makeParticles(filterEl);
            navLinks.forEach(l => l.classList.remove('active'));
            e.target.classList.add('active');
            
            textEl.classList.remove('active');
            void textEl.offsetWidth; 
            textEl.classList.add('active');
            setTimeout(() => {
                isClicking = false;
            }, 1000);
        });
    });

    const active = container.querySelector('.nav-link.active');
    if(active) {
        setTimeout(() => {
            updatePos(active);
            textEl.classList.add('active');
        }, 100);
    }

    const exploreBtn = document.querySelector('.explore-btn');
    const destinationNav = document.querySelector('.nav-link[href="#destination"]');

    if (exploreBtn && destinationNav) {
        exploreBtn.addEventListener('click', (e) => {
            e.preventDefault();
            isClicking = true;
            
            destinationNav.click();
            document.querySelector('#destination').scrollIntoView({ 
                behavior: 'smooth' 
            });

            setTimeout(() => {
                isClicking = false;
            }, 1000);
        });
    }

    const sections = document.querySelectorAll('section, header'); 

    const observerOptions = {
        root: null,
        rootMargin: '-30% 0px -60% 0px', 
        threshold: 0 
    };

    const observer = new IntersectionObserver((entries) => {
        if (isClicking) return;

        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const currentId = entry.target.getAttribute('id');
                const activeLink = document.querySelector(`.nav-link[href="#${currentId}"]`);

                if (activeLink) {
                    navLinks.forEach(link => link.classList.remove('active'));
                    activeLink.classList.add('active');
                    updatePos(activeLink);
                    textEl.classList.add('active');
                }
            }
        });
    }, observerOptions);

    sections.forEach(section => {
        observer.observe(section);
    });

});