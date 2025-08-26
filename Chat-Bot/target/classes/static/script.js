class ChatBot {
    constructor() {
        this.messageInput = document.getElementById('messageInput');
        this.sendButton = document.getElementById('sendButton');
        this.chatMessages = document.getElementById('chatMessages');
        this.typingIndicator = document.getElementById('typingIndicator');
        this.quickButtons = document.querySelectorAll('.quick-btn');

        // Backend configuration - Update these URLs for your Spring Boot backend
        this.API_BASE_URL = 'http://localhost:8080';
        this.CHAT_ENDPOINT = '/api/chat'; // Change this to your chat endpoint

        this.initEventListeners();
        this.updateTime();
        this.animateParticles();
    }

    initEventListeners() {
        // Send button click
        this.sendButton.addEventListener('click', () => this.sendMessage());

        // Enter key press
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Input focus effects
        this.messageInput.addEventListener('focus', () => {
            this.messageInput.parentElement.classList.add('focused');
        });

        this.messageInput.addEventListener('blur', () => {
            this.messageInput.parentElement.classList.remove('focused');
        });

        // Quick action buttons
        this.quickButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const message = btn.getAttribute('data-message');
                this.messageInput.value = message;
                this.sendMessage();
            });
        });

        // Header minimize button
        const minimizeBtn = document.querySelector('.minimize-btn');
        if (minimizeBtn) {
            minimizeBtn.addEventListener('click', () => {
                this.toggleMinimize();
            });
        }
    }

    async sendMessage() {
        const messageText = this.messageInput.value.trim();

        if (!messageText) {
            this.shakeInput();
            return;
        }

        // Clear input
        this.messageInput.value = '';

        // Add user message to chat
        this.addUserMessage(messageText);

        // Show typing indicator
        this.showTypingIndicator();

        // Send to backend and get response
        try {
            const botResponse = await this.sendToBackend(messageText);
            this.hideTypingIndicator();
            this.addBotMessage(botResponse);
        } catch (error) {
            this.hideTypingIndicator();
            this.addBotMessage("Sorry, I'm having trouble connecting right now. Please try again later.");
            console.error('Chat error:', error);
        }
    }

    async sendToBackend(message) {
        try {
            const response = await fetch(`${this.API_BASE_URL}${this.CHAT_ENDPOINT}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    message: message,
                    timestamp: new Date().toISOString()
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            // Expecting backend to return { response: "bot message" }
            // Adjust this based on your Spring Boot response structure
            return data.response || data.message || "I received your message!";

        } catch (error) {
            console.error('Backend communication error:', error);
            throw error;
        }
    }

    addUserMessage(message) {
        const messageContainer = document.createElement('div');
        messageContainer.className = 'message-container user-message-container';

        messageContainer.innerHTML = `
            <div class="message user-message">
                <div class="message-content">
                    <p>${this.escapeHtml(message)}</p>
                </div>
                <div class="message-time">${this.getCurrentTime()}</div>
            </div>
        `;

        this.chatMessages.appendChild(messageContainer);
        this.scrollToBottom();
        this.animateMessage(messageContainer);
    }

    addBotMessage(message) {
        const messageContainer = document.createElement('div');
        messageContainer.className = 'message-container bot-message-container';

        messageContainer.innerHTML = `
            <div class="message bot-message">
                <div class="message-content">
                    <p>${this.escapeHtml(message)}</p>
                </div>
                <div class="message-time">${this.getCurrentTime()}</div>
            </div>
        `;

        this.chatMessages.appendChild(messageContainer);
        this.scrollToBottom();
        this.animateMessage(messageContainer);
    }

    showTypingIndicator() {
        this.typingIndicator.classList.add('show');
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        this.typingIndicator.classList.remove('show');
    }

    animateMessage(messageElement) {
        messageElement.style.opacity = '0';
        messageElement.style.transform = 'translateY(20px) scale(0.9)';

        setTimeout(() => {
            messageElement.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
            messageElement.style.opacity = '1';
            messageElement.style.transform = 'translateY(0) scale(1)';
        }, 100);
    }

    shakeInput() {
        this.messageInput.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(() => {
            this.messageInput.style.animation = '';
        }, 500);
    }

    scrollToBottom() {
        setTimeout(() => {
            this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
        }, 100);
    }

    getCurrentTime() {
        return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    updateTime() {
        const timeElements = document.querySelectorAll('.message-time');
        const now = new Date();

        timeElements.forEach(element => {
            if (element.textContent === 'Just now') {
                const messageTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                element.textContent = messageTime;
            }
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    toggleMinimize() {
        const chatContainer = document.querySelector('.chat-container');
        chatContainer.style.transform = chatContainer.style.transform === 'scale(0.1)'
            ? 'scale(1)'
            : 'scale(0.1)';
    }

    animateParticles() {
        const particles = document.querySelectorAll('.particle');

        particles.forEach((particle, index) => {
            const animationDuration = 6 + Math.random() * 4;
            const delay = Math.random() * 3;

            particle.style.animationDuration = `${animationDuration}s`;
            particle.style.animationDelay = `${delay}s`;

            setInterval(() => {
                particle.style.left = Math.random() * 90 + '%';
            }, (animationDuration + delay) * 1000);
        });
    }

    // Method to programmatically add messages (useful for testing)
    simulateBotMessage(message) {
        this.showTypingIndicator();
        setTimeout(() => {
            this.hideTypingIndicator();
            this.addBotMessage(message);
        }, 1500);
    }

    // Method to clear chat history
    clearChat() {
        const messages = this.chatMessages.querySelectorAll('.message-container:not(.welcome-message)');
        messages.forEach(message => message.remove());
    }

    // Method to set backend configuration
    configureBackend(baseUrl, endpoint) {
        this.API_BASE_URL = baseUrl;
        this.CHAT_ENDPOINT = endpoint;
    }
}

// Add CSS animation for input shake effect
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
`;
document.head.appendChild(style);

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const chatbot = new ChatBot();

    // Make chatbot globally accessible for debugging/testing
    window.chatbot = chatbot;

    console.log('🤖 Chatbot initialized successfully!');
    console.log('💡 Use window.chatbot to access chatbot methods');
    console.log('📡 Backend URL:', chatbot.API_BASE_URL);
});

// Service Worker registration for better performance (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => console.log('SW registered'))
            .catch(error => console.log('SW registration failed'));
    });
}