document.addEventListener('DOMContentLoaded', function() {
    const messageList = document.getElementById('message-list');
    const userInput = document.getElementById('user-input');
    const sendButton = document.getElementById('send-button');
    const quickButtons = document.querySelectorAll('.quick-btn');
    const navLinks = document.querySelectorAll('.nav-link');
    const comingSoonModal = document.getElementById('coming-soon-modal');
    const modalCloseBtn = document.querySelector('.modal-close-btn');
    const chatSection = document.getElementById('chat-section');
    const authModal = document.getElementById('auth-modal');
    const authForm = document.getElementById('auth-form');
    const authTitle = document.getElementById('auth-title');
    const authSubmitBtn = document.getElementById('auth-submit-btn');
    const authToggleLink = document.getElementById('auth-toggle-link');
    const authTogglePrompt = document.getElementById('auth-toggle-prompt');
    const authError = document.getElementById('auth-error');
    const authButtons = document.getElementById('auth-buttons');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileSidebarOverlay = document.querySelector('.mobile-sidebar-overlay');
    const appContainer = document.getElementById('app-container');
    
    // Journal Elements
    const journalModal = document.getElementById('journal-modal');
    const newJournalBtn = document.getElementById('new-journal-btn');
    const journalForm = document.getElementById('journal-form');
    const journalEntriesContainer = document.getElementById('journal-entries');

    // Splash Screen Logic
    const splashScreen = document.getElementById('splash-screen');
    if (splashScreen) {
        // Create Particles
        const particlesContainer = document.getElementById('particles-container');
        if (particlesContainer) {
            for (let i = 0; i < 40; i++) {
                const particle = document.createElement('div');
                particle.classList.add('absolute', 'bg-primary', 'rounded-full');
                
                const size = Math.random() * 4 + 2; // 2px - 6px arası boyut
                particle.style.width = `${size}px`;
                particle.style.height = `${size}px`;
                particle.style.left = `${Math.random() * 100}%`;
                particle.style.top = '100%';
                
                const duration = Math.random() * 10 + 5; // 5s - 15s arası süre
                const delay = Math.random() * -15; // Negatif delay ile hemen görünür başlasın
                particle.style.animation = `floatUp ${duration}s linear ${delay}s infinite`;
                
                particlesContainer.appendChild(particle);
            }
        }

        window.addEventListener('load', () => {
            setTimeout(() => {
                splashScreen.style.opacity = '0';
                setTimeout(() => {
                    splashScreen.style.display = 'none';
                }, 700);
            }, 1500);
        });
    }

    let isLoggedIn = false;
    let currentUser = null;

    // Sohbet Geçmişi (Context takibi için)
    let conversationHistory = [];

    // Auth check on load
    checkAuthStatus();

    // Auth functions
    async function checkAuthStatus() {
        try {
            const response = await fetch('../auth.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'check' })
            });
            const data = await response.json();
            if (data.logged_in) {
                isLoggedIn = true;
                currentUser = data.user;
                showChat();
            } else {
                showAuthModal();
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            showAuthModal();
        }
    }

    function showAuthModal() {
        authModal.style.display = 'flex';
        authModal.classList.add('active');
        userInput.disabled = true;
        sendButton.disabled = true;
        quickButtons.forEach(btn => btn.disabled = true);
        // Add login/signup buttons to header
        authButtons.innerHTML = `
            <button id="login-btn" class="btn btn-secondary">Login</button>
            <button id="signup-btn" class="btn btn-primary">Sign Up</button>
        `;
        document.getElementById('login-btn').addEventListener('click', () => {
            authTitle.textContent = 'Login';
            authSubmitBtn.textContent = 'Continue';
            authTogglePrompt.textContent = "Don't have an account?";
            authToggleLink.textContent = 'Sign Up';
            authModal.style.display = 'flex';
            authModal.classList.add('active');
        });
        document.getElementById('signup-btn').addEventListener('click', () => {
            authTitle.textContent = 'Sign Up';
            authSubmitBtn.textContent = 'Sign Up';
            authTogglePrompt.textContent = 'Already have an account?';
            authToggleLink.textContent = 'Login';
            authModal.style.display = 'flex';
            authModal.classList.add('active');
        });
    }

    function hideAuthModal() {
        authModal.style.display = 'none';
        authModal.classList.remove('active');
    }

    function showChat() {
        hideAuthModal();
        userInput.disabled = false;
        sendButton.disabled = false;
        quickButtons.forEach(btn => btn.disabled = false);
        // Add logout button
        authButtons.innerHTML = `<button id="logout-btn" class="btn btn-secondary">Logout</button>`;
        document.getElementById('logout-btn').addEventListener('click', logout);
    }

    async function logout() {
        try {
            await fetch('../auth.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'logout' })
            });
            isLoggedIn = false;
            currentUser = null;
            authButtons.innerHTML = '';
            showAuthModal();
        } catch (error) {
            console.error('Logout failed:', error);
        }
    }

    // Mobile menu toggle
    function toggleMobileSidebar() {
        appContainer.classList.toggle('sidebar-open');
        if (appContainer.classList.contains('sidebar-open')) {
            mobileSidebarOverlay.style.display = 'block';
        } else {
            mobileSidebarOverlay.style.display = 'none';
        }
    }

    mobileMenuBtn.addEventListener('click', toggleMobileSidebar);
    mobileSidebarOverlay.addEventListener('click', toggleMobileSidebar);

    // Sidebar Navigasyon İşlemleri (Coming Soon Modalı)
    const comingSoonFeatures = ['deep-conversation', 'life-plan'];
    const featureSections = document.querySelectorAll('.feature-section');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const feature = link.getAttribute('data-feature');

            // Aktif sınıfını güncelle
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Tüm bölümleri gizle
            featureSections.forEach(section => section.classList.add('hidden'));

            if (comingSoonFeatures.includes(feature)) {
                // Coming Soon özellikler için modal aç
                const featureName = link.querySelector('span').textContent;
                document.getElementById('coming-soon-title').textContent = featureName;
                document.getElementById('coming-soon-message').textContent = 'Coming Soon';
                comingSoonModal.style.display = 'flex';
            } else {
                // Uygulanan özellikler için ilgili bölümü göster
                const sectionId = `${feature}-section`;
                const section = document.getElementById(sectionId);
                if (section) {
                    section.classList.remove('hidden');
                    if (feature === 'journal') {
                        loadJournalEntries();
                    }
                }
            }

            // Mobilde menüye tıklandığında sidebar'ı kapat
            if (window.innerWidth < 768 && appContainer.classList.contains('sidebar-open')) {
                toggleMobileSidebar();
            }
        });
    });

    // Modalı kapatma
    modalCloseBtn.addEventListener('click', () => {
        comingSoonModal.style.display = 'none';
    });

    // Settings toggle
    const settingsToggle = document.getElementById('settings-toggle');
    const settingsForm = document.getElementById('settings-form');
    settingsToggle.addEventListener('click', () => {
        settingsForm.classList.toggle('hidden');
        if (settingsForm.classList.contains('hidden')) {
            settingsToggle.textContent = 'Toggle Settings';
        } else {
            settingsToggle.textContent = 'Hide Settings';
        }
    });

    // Auth modal close
    document.querySelectorAll('.modal-close-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            comingSoonModal.style.display = 'none';
            journalModal.style.display = 'none';
            hideAuthModal();
        });
    });

    // Auth toggle
    authToggleLink.addEventListener('click', () => {
        const isLogin = authTitle.textContent === 'Login';
        authTitle.textContent = isLogin ? 'Sign Up' : 'Login';
        authSubmitBtn.textContent = isLogin ? 'Sign Up' : 'Continue';
        authTogglePrompt.textContent = isLogin ? 'Already have an account?' : "Don't have an account?";
        authToggleLink.textContent = isLogin ? 'Login' : 'Sign Up';
    });

    // Auth form submit
    authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const isLogin = authTitle.textContent === 'Login';
        const email = document.getElementById('auth-email').value;
        const password = document.getElementById('auth-password').value;
        authError.style.display = 'none';

        try {
            const response = await fetch('../auth.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: isLogin ? 'login' : 'signup',
                    email,
                    password
                })
            });
            const data = await response.json();
            if (data.success) {
                isLoggedIn = true;
                currentUser = email;
                showChat();
            } else {
                authError.textContent = data.message;
                authError.style.display = 'block';
            }
        } catch (error) {
            console.error('Auth error:', error);
            authError.textContent = 'Bağlantı hatası';
            authError.style.display = 'block';
        }
    });

    // Mesaj gönderme fonksiyonu
    async function sendMessage(text) {
        if (!isLoggedIn) {
            showAuthModal();
            return;
        }
        if (!text.trim()) return;

        // Kullanıcı mesajını ekle
        addMessage(text, 'user');
        userInput.value = '';

        try {
            // Backend'e istek at
            const response = await fetch('../chat.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    message: text,
                    history: conversationHistory
                })
            });

            if (response.ok) {
                const data = await response.json();
                // Backend'den gelen cevabı göster
                const aiResponse = data.reply || data.response || data.message || "Cevap alınamadı";
                await typeAiMessage(aiResponse);

                // Geçmişi güncelle (Yapay zeka bağlamı kopmasın diye)
                conversationHistory.push({ role: 'user', content: text });
                conversationHistory.push({ role: 'model', content: aiResponse });
            } else {
                console.error('Backend yanıt vermedi');
                await typeAiMessage("Üzgünüm, şu anda bağlantı kurulamıyor. Lütfen daha sonra tekrar deneyin.");
            }
        } catch (error) {
            console.error('Hata:', error);
            await typeAiMessage("Bir bağlantı hatası oluştu.");
        }
    }

    // Kullanıcı mesajını UI'ya ekleme fonksiyonu
    function addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message-bubble', 'user-message');

        messageDiv.textContent = text;
        messageList.appendChild(messageDiv);
        messageList.scrollTop = messageList.scrollHeight;
    }

    // AI mesajını harf harf yazdıran animasyonlu fonksiyon
    async function typeAiMessage(text) {
        const messageDiv = document.createElement('div');
        // "mesaj kutucuk olmasın" isteğine göre, AI mesajları için bubble kullanmıyoruz.
        messageDiv.classList.add('ai-response-text', 'text-gray-200', 'leading-relaxed', 'py-2', 'whitespace-pre-wrap');
        messageList.appendChild(messageDiv);

        // Yazma animasyonu
        for (let i = 0; i < text.length; i++) {
            messageDiv.innerHTML += text.charAt(i);
            // Her karakterden sonra scroll'u en alta indir
            messageList.scrollTop = messageList.scrollHeight;
            // Yazma hızını ayarlamak için kısa bir bekleme
            await new Promise(resolve => setTimeout(resolve, 15));
        }
    }

    // Event Listeners (Olay Dinleyicileri)
    
    // Gönder butonu
    sendButton.addEventListener('click', () => {
        sendMessage(userInput.value);
    });

    // Enter tuşu
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage(userInput.value);
        }
    });

    // Hızlı butonlar (Quick Buttons) için listener
    quickButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const prompt = btn.getAttribute('data-prompt');
            if (prompt) {
                sendMessage(prompt);
            }
        });
    });

    // Journal Logic
    if (newJournalBtn) {
        newJournalBtn.addEventListener('click', () => {
            journalModal.style.display = 'flex';
        });
    }

    if (journalForm) {
        journalForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = document.getElementById('journal-title').value;
            const content = document.getElementById('journal-content').value;
            
            const entry = {
                id: Date.now(),
                title,
                content,
                date: new Date().toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' }),
                timestamp: Date.now()
            };

            saveJournalEntry(entry);
            journalForm.reset();
            journalModal.style.display = 'none';
            loadJournalEntries();

            // Switch to Chat and Request AI Feedback
            featureSections.forEach(section => section.classList.add('hidden'));
            if (chatSection) chatSection.classList.remove('hidden');

            navLinks.forEach(l => l.classList.remove('active'));
            const chatLink = document.querySelector('.nav-link[data-feature="chat"]');
            if (chatLink) chatLink.classList.add('active');

            const aiPrompt = `Yeni Günlük Girdisi:\nBaşlık: ${title}\n\n${content}\n\n(Lütfen bu yazdıklarımı analiz et ve yorumla.)`;
            sendMessage(aiPrompt);
        });
    }

    function saveJournalEntry(entry) {
        const userKey = currentUser ? `journal_${currentUser}` : 'journal_guest';
        const entries = JSON.parse(localStorage.getItem(userKey) || '[]');
        entries.unshift(entry);
        localStorage.setItem(userKey, JSON.stringify(entries));
    }

    function loadJournalEntries() {
        if (!journalEntriesContainer) return;
        
        const userKey = currentUser ? `journal_${currentUser}` : 'journal_guest';
        const entries = JSON.parse(localStorage.getItem(userKey) || '[]');
        
        journalEntriesContainer.innerHTML = entries.map(entry => `
            <div class="bg-dark-card/50 border border-white/5 p-6 rounded-2xl hover:bg-dark-card transition-colors">
                <div class="flex justify-between items-start mb-3">
                    <h4 class="text-xl font-bold text-white">${entry.title}</h4>
                    <span class="text-xs text-gray-500 bg-white/5 px-2 py-1 rounded-lg">${entry.date}</span>
                </div>
                <p class="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">${entry.content}</p>
            </div>
        `).join('');

        if (entries.length === 0) {
            journalEntriesContainer.innerHTML = '<div class="text-center text-gray-500 py-10">Henüz bir günlük girişi yok. İlk yazını yazmaya başla!</div>';
        }
    }
});