document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const messageDiv = document.getElementById('message');
    const submitBtn = document.querySelector('.btn-primary');
    const originalBtnText = submitBtn.innerHTML;
    
    messageDiv.textContent = '';
    messageDiv.className = 'message';
    
    // Show loading state
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
    
    const formData = {
        username: document.getElementById('username').value,
        password: document.getElementById('password').value
    };
    
    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Store token in localStorage as backup
            if (data.token) {
                localStorage.setItem('token', data.token);
            }
            
            messageDiv.innerHTML = `<i class="fas fa-check-circle"></i> ${data.message}`;
            messageDiv.className = 'message success';
            
            // Add success animation
            submitBtn.style.background = 'linear-gradient(135deg, #28a745 0%, #20c997 100%)';
            submitBtn.innerHTML = '<i class="fas fa-check"></i> Logging in...';
            
            // Redirect to dashboard after 1 second
            setTimeout(() => {
                window.location.href = '/userdashboard';
            }, 1000);
        } else {
            messageDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${data.message}`;
            messageDiv.className = 'message error';
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
            
            // Shake animation on error
            document.getElementById('loginForm').style.animation = 'shake 0.5s';
            setTimeout(() => {
                document.getElementById('loginForm').style.animation = '';
            }, 500);
        }
    } catch (error) {
        messageDiv.innerHTML = '<i class="fas fa-times-circle"></i> Login failed. Please try again.';
        messageDiv.className = 'message error';
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
        console.error('Error:', error);
    }
});

// Add shake animation
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
`;
document.head.appendChild(style);

// Add input focus animations
document.querySelectorAll('input').forEach(input => {
    input.addEventListener('focus', function() {
        this.parentElement.style.transform = 'scale(1.02)';
    });
    
    input.addEventListener('blur', function() {
        this.parentElement.style.transform = 'scale(1)';
    });
});
