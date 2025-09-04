// Simplified Navigation JavaScript (no health checks)

// Highlight current page in navigation
function getCurrentPage() {
    const path = window.location.pathname;
    const filename = path.split('/').pop().replace('.html', '');
    return filename === 'index' ? null : filename;
}

function highlightCurrentPage() {
    const currentPage = getCurrentPage();
    if (currentPage) {
        const navLink = document.getElementById(`nav-${currentPage}`);
        if (navLink) {
            navLink.classList.add('active');
        }
    }
}

// Mobile sidebar toggle
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        sidebar.classList.toggle('open');
    }
}

function setupMobileSidebar() {
    document.addEventListener('click', (e) => {
        const sidebar = document.getElementById('sidebar');
        const mobileToggle = document.querySelector('.mobile-toggle');
        
        if (window.innerWidth <= 768 && 
            sidebar && 
            !sidebar.contains(e.target) && 
            mobileToggle && 
            !mobileToggle.contains(e.target)) {
            sidebar.classList.remove('open');
        }
    });
}

function initNavigation() {
    highlightCurrentPage();
    setupMobileSidebar();
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
});
