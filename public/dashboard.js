// Check if user is logged in (has token)
window.addEventListener('DOMContentLoaded', () => {
    const token = getCookie('token') || localStorage.getItem('token');
    if (!token) {
        alert('Please login to access the dashboard');
        window.location.href = '/login';
    }
});

// Helper function to get cookie
function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
}

// Check Balance button handler
document.getElementById('checkBalanceBtn').addEventListener('click', async () => {
    const messageDiv = document.getElementById('message');
    const balanceDisplay = document.getElementById('balanceDisplay');
    const balanceAmount = document.getElementById('balanceAmount');
    const checkBalanceBtn = document.getElementById('checkBalanceBtn');
    const originalBtnText = checkBalanceBtn.innerHTML;
    
    messageDiv.textContent = '';
    messageDiv.className = 'message';
    balanceDisplay.classList.add('hidden');
    
    // Show loading state
    checkBalanceBtn.classList.add('loading');
    checkBalanceBtn.disabled = true;
    checkBalanceBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Checking...';
    
    const token = getCookie('token') || localStorage.getItem('token');
    
    if (!token) {
        messageDiv.innerHTML = '<i class="fas fa-exclamation-circle"></i> Please login to check balance';
        messageDiv.className = 'message error';
        checkBalanceBtn.classList.remove('loading');
        checkBalanceBtn.disabled = false;
        checkBalanceBtn.innerHTML = originalBtnText;
        setTimeout(() => {
            window.location.href = '/login';
        }, 2000);
        return;
    }
    
    try {
        const response = await fetch('/api/balance/check', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            credentials: 'include'
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Format balance with currency symbol
            const formattedBalance = new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
                minimumFractionDigits: 2
            }).format(data.balance);
            
            // Animate balance reveal
            balanceAmount.textContent = formattedBalance;
            balanceDisplay.classList.remove('hidden');
            
            // Trigger confetti animation
            triggerConfetti();
            
            messageDiv.innerHTML = `<i class="fas fa-check-circle"></i> ${data.message}`;
            messageDiv.className = 'message success';
            
            // Reset button
            checkBalanceBtn.classList.remove('loading');
            checkBalanceBtn.disabled = false;
            checkBalanceBtn.innerHTML = originalBtnText;
            
            // Add success pulse to button
            checkBalanceBtn.style.background = 'linear-gradient(135deg, #28a745 0%, #20c997 100%)';
            setTimeout(() => {
                checkBalanceBtn.style.background = '';
            }, 2000);
        } else {
            messageDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${data.message}`;
            messageDiv.className = 'message error';
            checkBalanceBtn.classList.remove('loading');
            checkBalanceBtn.disabled = false;
            checkBalanceBtn.innerHTML = originalBtnText;
            
            // If token expired or invalid, redirect to login
            if (data.message.includes('expired') || data.message.includes('invalid') || data.message.includes('login')) {
                setTimeout(() => {
                    localStorage.removeItem('token');
                    window.location.href = '/login';
                }, 2000);
            }
        }
    } catch (error) {
        messageDiv.innerHTML = '<i class="fas fa-times-circle"></i> Failed to check balance. Please try again.';
        messageDiv.className = 'message error';
        checkBalanceBtn.classList.remove('loading');
        checkBalanceBtn.disabled = false;
        checkBalanceBtn.innerHTML = originalBtnText;
        console.error('Error:', error);
    }
});

// Enhanced confetti animation function
function triggerConfetti() {
    const duration = 4000;
    const animationEnd = Date.now() + duration;
    const defaults = { 
        startVelocity: 30, 
        spread: 360, 
        ticks: 60, 
        zIndex: 9999,
        colors: ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe', '#ffd700']
    };

    function randomInRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
            return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        
        // Launch confetti from multiple positions
        confetti({
            ...defaults,
            particleCount,
            origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
        });
        confetti({
            ...defaults,
            particleCount,
            origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
        });
    }, 200);
    
    // Final burst
    setTimeout(() => {
        confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe', '#ffd700']
        });
    }, 500);
    
    // Additional bursts
    setTimeout(() => {
        confetti({
            particleCount: 100,
            angle: 60,
            spread: 55,
            origin: { x: 0 }
        });
        confetti({
            particleCount: 100,
            angle: 120,
            spread: 55,
            origin: { x: 1 }
        });
    }, 1000);
}

// Logout button handler
document.getElementById('logoutBtn').addEventListener('click', () => {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('token');
        // Clear cookie by setting it to expire
        document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        window.location.href = '/login';
    }
});

// Add button hover effects
document.querySelectorAll('.btn-primary, .btn-secondary').forEach(btn => {
    btn.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-3px) scale(1.02)';
    });
    
    btn.addEventListener('mouseleave', function() {
        this.style.transform = '';
    });
});
