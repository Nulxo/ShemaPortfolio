function loadNavbar() {
    fetch('navbar.html')
        .then(response => response.text())
        .then(data => {
            document.getElementById('navbar-placeholder').innerHTML = data;
            initNavbar();
        })
        .catch(error => console.error('Navbar error:', error));
}

function initNavbar() {
    const menuArea = document.querySelector('.nav-menu-area'); // NEW
    const navBtn = document.querySelector('.nav-btn');
    const navMenu = document.querySelector('.nav-menu');

    function getPageTitle() {
        const path = window.location.pathname;
        const page = path.split('/').pop().split('.').slice(0, -1).join('.') || 'index';
        const titleMap = {
            'index': 'Home',
            'photos': 'Photos',
            'videos': 'Videos',
            'graphics': 'Graphics',
            'about': 'About'
        };
        return titleMap[page] || page.charAt(0).toUpperCase() + page.slice(1);
    }

    const titleElement = document.getElementById('pageTitle');
    if (titleElement) {
        titleElement.innerHTML = ` ❘ ${getPageTitle()}`;
    }

    // --- Menu animation setup ---  (NEW — replaces your toggle block)
    if (!menuArea || !navBtn || !navMenu) {
        console.error('Navbar elements not found after load!');
        return;
    }

    setSmallState(menuArea);

    menuArea.querySelectorAll('.nav-item').forEach((item, i) => {
        item.style.setProperty('--index', i);
        const icon = item.querySelector('.nav-item-icon');
        if (icon && !icon.querySelector('i')) {
            icon.innerHTML = '<i></i>';
        }
    });

    menuArea.querySelectorAll('.nav-social-item').forEach((item, i) => {
        item.style.setProperty('--index', i);
    });

    const btnInner = navBtn.querySelector('.nav-btn-inner');
    const btnContent = navBtn.querySelector('.nav-btn-content');
    const btnText = navBtn.querySelector('.nav-btn-text');
    if (btnContent && btnText && btnContent.querySelectorAll('.nav-btn-text').length < 2) {
        btnContent.appendChild(btnText.cloneNode(true));
    }

    let clickLock = false;
    
    navBtn.addEventListener('click', function (e) {
    e.preventDefault();
    e.stopPropagation();
    if (clickLock) return;
    clickLock = true;

    if (menuArea.classList.contains('open')) {
        // Closing — reverse everything at once
        menuArea.classList.remove('open', 'open-arrow');
        setTimeout(() => menuArea.classList.remove('open-instant'), 300);
    } else {
        // Opening — everything at once
        menuArea.classList.add('open', 'open-instant', 'open-arrow');
    }

    setTimeout(() => { clickLock = false; }, 750);
    });

    document.addEventListener('click', function (e) {
        if (menuArea.classList.contains('open-instant') &&
            !e.target.closest('.nav-menu') &&
            !e.target.closest('.nav-btn')) {
            navBtn.click();
        }
    });

    navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', function () {
            if (menuArea.classList.contains('open')) {
                navBtn.click();
            }
        });
    });

    window.addEventListener('resize', () => setSmallState(menuArea));
    setTimeout(() => menuArea.classList.add('anim'), 100);

    initScrollHide();
}

function setSmallState(menuArea) {
    const button = menuArea.querySelector('.nav-btn');
    const menu = menuArea.querySelector('.nav-menu');
    if (!button || !menu) return;

    const btnRect = button.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();

    const buttonRight = (btnRect.right - menuRect.right) + 'px';
    const buttonTop = (btnRect.top - menuRect.top) + 'px';

    menuArea.style.setProperty('--button-right', buttonRight);
    menuArea.style.setProperty('--button-top', buttonTop);
    menuArea.style.setProperty('--button-height', btnRect.height + 'px');
    menuArea.style.setProperty('--button-width', btnRect.width + 'px');

    // Propagate padding from the first list item so spacing stays consistent
    menuArea.querySelectorAll('.nav-list').forEach(list => {
        const first = list.querySelector('.nav-item');
        if (!first) return;
        const pad = getComputedStyle(first).paddingBottom;
        list.querySelectorAll('.nav-item').forEach(item => {
            item.style.setProperty('--padding-top', pad);
        });
    });
}


function initScrollHide() {
    const nav = document.querySelector('.main-nav');
    if (!nav) return;

    const hero = document.querySelector('.hero');
    const heroHeight = hero ? hero.offsetHeight : window.innerHeight;

    let lastY = window.scrollY;
    const threshold = 10;

    window.addEventListener('scroll', () => {
        const y = window.scrollY;

        if (y > heroHeight - 100) {
            nav.classList.add('nav-scrolled');
        } else {
            nav.classList.remove('nav-scrolled');
        }

        if (y <= 50) {
            nav.classList.remove('nav-hidden');
            lastY = y;
            return;
        }

        if (Math.abs(y - lastY) > threshold) {
            if (y > lastY) {
                nav.classList.add('nav-hidden');
            } else {
                nav.classList.remove('nav-hidden');
            }
            lastY = y;
        }
    }, { passive: true });
}

document.addEventListener('DOMContentLoaded', loadNavbar);