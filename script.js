// =============================================================
// SEGA Pro - Smart Election Guide Assistant
// Core State Management & Configuration
// =============================================================

/** Application state – tracks the user's current step and collected data */
const state = {
    currentStep: 'init',
    user: { age: null, isFirstTime: null, hasVoterId: null },
    quizScore: 0,
    journeyComplete: false
};

/** Centralized FAQ knowledge base – context-aware answers */
const FAQ_DATA = {
    register: {
        default: "📝 **How to Register to Vote:**\n\n1. Visit the official portal (voters.eci.gov.in)\n2. Select 'New Voter Registration' (Form 6)\n3. Fill in your personal details\n4. Upload your age & address proof\n5. Submit to get your Reference ID\n\n<a href='https://voters.eci.gov.in/' target='_blank' class='action-btn'>Open NVSP Portal</a>",
        noId: "Since you don't have a Voter ID yet, here is your exact action plan:\n\n1. **Go Online:** Visit voters.eci.gov.in\n2. **Sign Up/Login:** Create a quick account.\n3. **Fill Form 6:** This is the form for new voters.\n4. **Upload Docs:** Keep your Aadhaar & photo ready.\n5. **Track:** Save your Reference ID to check status later.\n\n<a href='https://voters.eci.gov.in/' target='_blank' class='action-btn'>Start Registration</a>"
    },
    documents: {
        default: "📄 **Required Documents for Registration:**\n\n• **Age Proof:** Aadhaar Card, PAN Card, Birth Certificate, or 10th Marksheet.\n• **Address Proof:** Aadhaar Card, Passport, or recent Utility Bill (Water/Electricity).\n• **Photograph:** Recent passport-size color photo.",
        firstTime: "As a first-time voter, make sure you have these specific documents ready before opening the portal:\n\n1. **Age Proof:** (e.g., 10th marksheet or Birth Certificate)\n2. **Address Proof:** (e.g., Aadhaar Card or Utility Bill)\n3. **Recent Photo:** (Passport size, white background)\n\n<a href='https://voters.eci.gov.in/' target='_blank' class='action-btn'>View Document Guidelines</a>"
    },
    date: "📅 **Election Dates & Deadlines:**\n\nElection schedules are announced by the ECI a few weeks prior to voting. \n*General Tip:* Always ensure your name is on the electoral roll at least 1 month before anticipated elections.\n\n<a href='https://electoralsearch.eci.gov.in/' target='_blank' class='action-btn'>Check Roll Status</a>",
    booth: "🔍 **How to Find Your Polling Booth:**\n\n1. Go to the Electoral Search Portal.\n2. Enter your EPIC (Voter ID) number or personal details.\n3. Your exact booth address and part number will be displayed.\n\n<a href='https://electoralsearch.eci.gov.in/' target='_blank' class='action-btn'>Find My Booth</a>",
    evm: "🗳️ **Voting Day Process (Step-by-Step):**\n\n1. **Verification:** Show your Voter ID to the First Polling Officer.\n2. **Inking:** The Second Officer will mark your finger with indelible ink and give you a slip.\n3. **Signature:** Sign the register (Form 17A).\n4. **Voting:** Proceed to the EVM compartment, press the blue button next to your chosen candidate, and wait for the beep.\n5. **VVPAT:** Verify your printed slip in the VVPAT machine window (visible for 7 seconds).",
    result: "📊 **Election Results:**\n\nResults are declared on the official counting day set by the Election Commission. You can track live, real-time trends directly on their portal.\n\n<a href='https://results.eci.gov.in/' target='_blank' class='action-btn'>View Live Results</a>"
};

// =============================================================
// DOM Element References
// =============================================================
const dom = {
    chatMessages: document.getElementById('chat-messages'),
    chatForm: document.getElementById('chat-form'),
    userInput: document.getElementById('user-input'),
    quickReplies: document.getElementById('quick-replies'),
    progressFill: document.getElementById('progress-fill'),
    progressText: document.getElementById('progress-text'),
    themeToggle: document.getElementById('theme-toggle'),
    alertContainer: document.getElementById('alert-container'),
    voiceBtn: document.getElementById('voice-btn'),
    statusBadge: document.getElementById('status-badge')
};

// =============================================================
// Initialization
// =============================================================
document.addEventListener('DOMContentLoaded', () => {
    dom.themeToggle.addEventListener('click', toggleTheme);
    dom.chatForm.addEventListener('submit', onFormSubmit);
    setupVoiceInput();

    // Load Google Charts gauge package
    if (typeof google !== 'undefined' && google.charts) {
        google.charts.load('current', { packages: ['gauge'] });
    }

    startConversation();
});

function toggleTheme() {
    const html = document.documentElement;
    const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', next);
    dom.themeToggle.innerHTML = next === 'light'
        ? '<i class="ph ph-moon"></i>' : '<i class="ph ph-sun"></i>';
}

function onFormSubmit(e) {
    e.preventDefault();
    const text = dom.userInput.value.trim();
    if (!text) return;
    dom.userInput.value = '';
    handleUserInput(text);
}

function startConversation() {
    showTypingThenSend("👋 Hello! I'm SEGA Pro, your Smart Election Guide Assistant.", () => {
        showTypingThenSend("Let's personalize your journey. What is your age?", () => {
            state.currentStep = 'ask_age';
            updateProgress();
        });
    });
}

// =============================================================
// Core Logic – Input Handler (State Machine)
// =============================================================
function handleUserInput(text) {
    addUserMessage(text);
    clearQuickReplies();
    const lower = text.toLowerCase().trim();

    // FAQ interrupt – answer contextually without breaking flow
    if (tryFAQ(lower)) return;

    switch (state.currentStep) {
        case 'ask_age':       return handleAge(text);
        case 'ask_first_time': return handleFirstTime(lower);
        case 'ask_voter_id':  return handleVoterId(lower);
        case 'ask_register_help': return handleRegisterHelp(lower);
        case 'faq_mode':      return handleFaqMode(lower);
        case 'quiz_q1':       return handleQuizQ1(lower);
        case 'quiz_q2':       return handleQuizQ2(lower);
        case 'quiz_q3':       return handleQuizQ3(lower);
        default:
            showTypingThenSend("I'm not sure about that. Try asking about registration, documents, or say 'Quiz Me'.");
            break;
    }
}

// =============================================================
// Step Handlers – Each step is a clean, isolated function
// =============================================================

function handleAge(text) {
    const age = parseInt(text, 10);
    if (isNaN(age) || age <= 0 || age > 120) {
        showTypingThenSend("Hmm, that doesn't look like a valid age. Please enter a number between 1 and 120.", () => {
            showQuickReplies(['18', '21', '25']);
        });
        showAlert("Please enter a valid age", "warning");
        return;
    }
    state.user.age = age;

    if (age < 18) {
        const yearsLeft = 18 - age;
        showTypingThenSend(`You're ${age} years old — you'll be eligible in ${yearsLeft} year${yearsLeft > 1 ? 's' : ''}.`, () => {
            showTypingThenSend("You can still learn about the process! Ask me anything or take a quiz.", () => {
                state.currentStep = 'faq_mode';
                updateProgress();
                updateStatusBadge('not-eligible');
                showAlert("Not Eligible Yet", "info");
                showQuickReplies(['Quiz Me', 'Documents Needed', 'How does EVM work?']);
            });
        });
    } else {
        showTypingThenSend(`Great, you're ${age} — you meet the age requirement! ✅`, () => {
            setJourneyStep('registration');
            updateProgress();
            showTypingThenSend("Are you a first-time voter?", () => {
                state.currentStep = 'ask_first_time';
                showQuickReplies(['Yes', 'No']);
            });
        });
    }
}

function handleFirstTime(lower) {
    if (parseYesNo(lower) === null) {
        showTypingThenSend("Please answer with 'Yes' or 'No'.", () => showQuickReplies(['Yes', 'No']));
        return;
    }
    state.user.isFirstTime = parseYesNo(lower);
    const msg = state.user.isFirstTime
        ? "Welcome to your first election! I'll make sure you're fully prepared."
        : "Welcome back! Let's verify your readiness.";

    showTypingThenSend(msg, () => {
        updateProgress();
        showTypingThenSend("Do you currently have a valid Voter ID card?", () => {
            state.currentStep = 'ask_voter_id';
            showQuickReplies(['Yes', 'No']);
        });
    });
}

function handleVoterId(lower) {
    if (parseYesNo(lower) === null) {
        showTypingThenSend("Please answer with 'Yes' or 'No'.", () => showQuickReplies(['Yes', 'No']));
        return;
    }
    state.user.hasVoterId = parseYesNo(lower);

    if (state.user.hasVoterId) {
        setJourneyStep('voting');
        updateProgress();
        updateStatusBadge('ready');
        showTypingThenSend("Awesome! You have your Voter ID — you're all set to vote! 🗳️", () => {
            showTypingThenSend("On election day: locate your booth → verify your name → show ID → cast your vote.", () => {
                completeJourney();
            });
        });
    } else {
        setJourneyStep('verification');
        updateProgress();
        updateStatusBadge('needs-registration');
        showAlert("Registration Required ⚠️", "warning");
        showTypingThenSend("You'll need a Voter ID before you can vote. Would you like the registration steps?", () => {
            state.currentStep = 'ask_register_help';
            showQuickReplies(['Yes, show me', 'No thanks']);
        });
    }
}

function handleRegisterHelp(lower) {
    if (lower.includes('yes') || lower.includes('show')) {
        showTypingThenSend("Here's how to register:\n\n1. Visit nvsp.in (National Voter Service Portal)\n2. Select 'New Voter Registration' → Form 6\n3. Upload: Photo, Age proof, Address proof\n4. Submit & note your reference number\n5. Track status online using the reference number", () => {
            completeJourney();
        });
    } else {
        showTypingThenSend("No problem! Feel free to ask anything else.", () => {
            completeJourney();
        });
    }
}

function handleFaqMode(lower) {
    if (lower.includes('quiz')) return startQuiz();
    if (lower.includes('summary')) return showFinalSummary();
    if (lower.includes('score') || lower.includes('readiness')) return showReadinessScore();
    if (lower.includes('recommend') || lower.includes('tip')) return showTypingThenSend(generateRecommendations());

    // Fallback
    showTypingThenSend("You can ask about registration, documents, EVM, polling booth, or say 'Quiz Me' for a knowledge test!", () => {
        const replies = state.user.hasVoterId
            ? ['Polling Booth', 'How does EVM work?', 'Quiz Me', 'My Summary']
            : ['How to register', 'Documents Needed', 'Quiz Me', 'My Summary'];
        showQuickReplies(replies);
    });
}

// =============================================================
// FAQ Engine – Context-Aware
// =============================================================
function tryFAQ(lower) {
    // Only intercept if NOT in a quiz
    if (state.currentStep.startsWith('quiz_')) return false;
    // Only intercept during the setup flow if clear FAQ intent
    const inSetup = ['ask_age','ask_first_time','ask_voter_id','ask_register_help'].includes(state.currentStep);

    let answer = null;

    if (lower.includes('register') || lower.includes('how to register')) {
        answer = (!state.user.hasVoterId && state.user.hasVoterId !== null)
            ? FAQ_DATA.register.noId : FAQ_DATA.register.default;
    } else if (lower.includes('document') || lower.includes('proof')) {
        answer = (state.user.isFirstTime) ? FAQ_DATA.documents.firstTime : FAQ_DATA.documents.default;
    } else if (lower.includes('date') || lower.includes('when is')) {
        answer = FAQ_DATA.date;
    } else if (lower.includes('booth') || lower.includes('polling')) {
        answer = FAQ_DATA.booth;
    } else if (lower.includes('evm') || lower.includes('machine')) {
        answer = FAQ_DATA.evm;
    } else if (lower.includes('result')) {
        answer = FAQ_DATA.result;
    }

    if (!answer) return false;

    showTypingThenSend(answer, () => {
        if (inSetup) resumeFlow();
    });
    return true;
}

function resumeFlow() {
    setTimeout(() => {
        showTypingThenSend("Let's continue where we left off…", () => {
            if (state.currentStep === 'ask_age') {
                showTypingThenSend("What is your age?");
            } else if (state.currentStep === 'ask_first_time') {
                showTypingThenSend("Are you a first-time voter?", () => showQuickReplies(['Yes', 'No']));
            } else if (state.currentStep === 'ask_voter_id') {
                showTypingThenSend("Do you have a valid Voter ID?", () => showQuickReplies(['Yes', 'No']));
            }
        });
    }, 500);
}

// =============================================================
// Quiz System (3 questions)
// =============================================================
function startQuiz() {
    state.quizScore = 0;
    showTypingThenSend("Let's test your knowledge! 🧠 (3 questions)", () => {
        showTypingThenSend("Q1: What is the minimum voting age in India?", () => {
            state.currentStep = 'quiz_q1';
            showQuickReplies(['16', '18', '21']);
        });
    });
}

function handleQuizQ1(lower) {
    if (lower.includes('18')) { state.quizScore++; showTypingThenSend("✅ Correct! The minimum voting age is 18."); }
    else { showTypingThenSend("❌ Incorrect — the correct answer is 18."); }
    setTimeout(() => {
        showTypingThenSend("Q2: Which form is used for new voter registration?", () => {
            state.currentStep = 'quiz_q2';
            showQuickReplies(['Form 6', 'Form 8', 'Form 11']);
        });
    }, 1200);
}

function handleQuizQ2(lower) {
    if (lower.includes('6') && !lower.includes('8')) { state.quizScore++; showTypingThenSend("✅ Correct! Form 6 is for new registrations."); }
    else { showTypingThenSend("❌ Incorrect — Form 6 is the correct answer."); }
    setTimeout(() => {
        showTypingThenSend("Q3: What does EPIC stand for?", () => {
            state.currentStep = 'quiz_q3';
            showQuickReplies(["Electors Photo Identity Card", "Election Public ID Card"]);
        });
    }, 1200);
}

function handleQuizQ3(lower) {
    if (lower.includes('electors photo')) { state.quizScore++; showTypingThenSend("✅ Correct! EPIC = Electors Photo Identity Card."); }
    else { showTypingThenSend("❌ It's 'Electors Photo Identity Card'."); }
    setTimeout(() => {
        showTypingThenSend(`Quiz complete! You scored ${state.quizScore}/3. ${state.quizScore === 3 ? '🏆 Perfect!' : state.quizScore >= 2 ? '👏 Well done!' : '📚 Keep learning!'}`, () => {
            state.currentStep = 'faq_mode';
            showAlert("Quiz Completed 🏆", "success");
            showQuickReplies(['My Summary', 'How to register', 'Documents Needed']);
        });
    }, 1200);
}

// =============================================================
// Intelligence Engine – Summary, Recommendations, Readiness
// =============================================================

/** Calculate progress dynamically from collected user data */
function calculateProgress() {
    let progress = 0;
    if (state.user.age !== null) {
        progress += (state.user.age >= 18) ? 25 : 10;
    }
    if (state.user.isFirstTime !== null) progress += 25;
    if (state.user.hasVoterId !== null) {
        progress += state.user.hasVoterId ? 50 : 25;
    }
    return Math.min(progress, 100);
}

/** Generate a readiness score out of 100 */
function getReadinessScore() {
    let score = 0;
    if (state.user.age !== null && state.user.age >= 18) score += 30;
    if (state.user.hasVoterId) score += 40;
    if (state.user.isFirstTime === false) score += 15; // Experienced voter bonus
    if (state.user.isFirstTime === true) score += 5;
    if (state.quizScore > 0) score += state.quizScore * 5;
    return Math.min(score, 100);
}

function showReadinessScore() {
    const score = getReadinessScore();
    let label, emoji;
    if (score >= 80) { label = 'Excellent'; emoji = '🟢'; }
    else if (score >= 50) { label = 'Good'; emoji = '🟡'; }
    else { label = 'Needs Improvement'; emoji = '🔴'; }
    showTypingThenSend(`${emoji} Your Readiness Score: ${score}/100 — ${label}\n\nThis score reflects your eligibility, registration status, experience, and quiz performance.`);
}

function generateRecommendations() {
    const tips = [];
    const u = state.user;
    if (u.age !== null && u.age < 18) {
        tips.push("📘 Start learning about the electoral process now so you're ready at 18.");
    }
    if (u.age >= 18 && !u.hasVoterId) {
        tips.push("📝 Register for your Voter ID as soon as possible at nvsp.in.");
        tips.push("📄 Gather your age proof and address proof documents in advance.");
    }
    if (u.isFirstTime) {
        tips.push("🗳️ Visit your polling booth location before election day to familiarize yourself.");
        tips.push("📱 Download the Voter Helpline App for quick access to your details.");
    }
    if (u.hasVoterId) {
        tips.push("✅ Verify your name on the electoral roll before election day.");
        tips.push("🆔 Carry your Voter ID and one backup photo-ID to the booth.");
    }
    if (tips.length === 0) tips.push("Complete the guided flow above to get personalized tips!");
    return "💡 Personalized Recommendations:\n\n" + tips.map((t, i) => `${i + 1}. ${t}`).join('\n');
}

function showFinalSummary() {
    const u = state.user;
    const eligible = u.age !== null && u.age >= 18 ? '✅ Eligible' : '❌ Not Eligible';
    const registered = u.hasVoterId ? '✅ Registered' : '⚠️ Not Registered';
    const readiness = u.hasVoterId ? '🟢 Ready to Vote' : (u.age >= 18 ? '🟡 Needs Registration' : '🔴 Not Yet Eligible');
    const score = getReadinessScore();

    const summary = `📋 Your Election Summary\n\n`
        + `• Age: ${u.age || 'Not provided'}\n`
        + `• First-time Voter: ${u.isFirstTime === null ? '—' : (u.isFirstTime ? 'Yes' : 'No')}\n`
        + `• Eligibility: ${eligible}\n`
        + `• Registration: ${registered}\n`
        + `• Voting Readiness: ${readiness}\n`
        + `• Readiness Score: ${score}/100`;

    showTypingThenSend(summary, () => {
        showTypingThenSend(generateRecommendations(), () => {
            showQuickReplies(['Quiz Me', 'Polling Booth', 'Documents Needed']);
        });
    });
}

/** Called when the main question flow is finished */
function completeJourney() {
    state.journeyComplete = true;
    state.currentStep = 'faq_mode';
    updateProgress();

    // Render Google Charts gauge in the dashboard
    renderReadinessGauge(getReadinessScore());

    setTimeout(() => {
        showFinalSummary();
        if (state.user.hasVoterId) showAlert("✅ You're Ready to Vote!", "success");
    }, 800);
}

/**
 * Renders a Google Charts Gauge showing the readiness score.
 * Uses the Google Visualization API (free, no API key required).
 */
function renderReadinessGauge(score) {
    // Guard: if Google Charts didn't load (e.g. offline), skip gracefully
    if (typeof google === 'undefined' || !google.visualization) {
        return;
    }

    // Create a dynamic chat message bubble for the gauge
    const gaugeMsg = document.createElement('div');
    gaugeMsg.className = 'message bot-message gauge-container';
    gaugeMsg.style.display = 'flex';
    gaugeMsg.style.justifyContent = 'center';
    gaugeMsg.style.padding = '1rem';
    
    const gaugeEl = document.createElement('div');
    gaugeEl.id = 'readiness-gauge';
    gaugeMsg.appendChild(gaugeEl);
    
    dom.chatMessages.appendChild(gaugeMsg);
    scrollToBottom();

    google.charts.setOnLoadCallback(() => {
        const data = google.visualization.arrayToDataTable([
            ['Label', 'Value'],
            ['Readiness', score]
        ]);

        const options = {
            width: 200,
            height: 140,
            redFrom: 0, redTo: 40,
            yellowFrom: 40, yellowTo: 70,
            greenFrom: 70, greenTo: 100,
            minorTicks: 5,
            max: 100
        };

        const chart = new google.visualization.Gauge(gaugeEl);
        chart.draw(data, options);
    });
}

// =============================================================
// UI Helpers
// =============================================================

function showTypingThenSend(text, callback) {
    const indicator = addTypingIndicator();
    const delay = Math.min(600 + text.length * 8, 1800); // Natural feel
    setTimeout(() => {
        indicator.remove();
        addBotMessage(text);
        if (callback) setTimeout(callback, 300);
    }, delay);
}

function addTypingIndicator() {
    const div = document.createElement('div');
    div.className = 'message bot-message typing-indicator';
    div.innerHTML = '<span class="dot"></span><span class="dot"></span><span class="dot"></span>';
    dom.chatMessages.appendChild(div);
    scrollToBottom();
    return div;
}

function addBotMessage(text) {
    const msg = document.createElement('div');
    msg.className = 'message bot-message';
    // Replace **text** with <strong>text</strong>
    let formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Replace newlines with <br>
    msg.innerHTML = formattedText.replace(/\n/g, '<br>');
    dom.chatMessages.appendChild(msg);
    scrollToBottom();
}

function addUserMessage(text) {
    const msg = document.createElement('div');
    msg.className = 'message user-message';
    msg.textContent = text;
    dom.chatMessages.appendChild(msg);
    scrollToBottom();
}

function scrollToBottom() {
    dom.chatMessages.scrollTop = dom.chatMessages.scrollHeight;
}

function showQuickReplies(replies) {
    clearQuickReplies();
    replies.forEach(label => {
        const btn = document.createElement('button');
        btn.className = 'quick-reply-btn';
        btn.textContent = label;
        btn.addEventListener('click', () => {
            dom.userInput.value = label;
            dom.chatForm.dispatchEvent(new Event('submit'));
        });
        dom.quickReplies.appendChild(btn);
    });
}

function clearQuickReplies() {
    dom.quickReplies.innerHTML = '';
}

function updateProgress() {
    const percent = calculateProgress();
    dom.progressFill.style.width = `${percent}%`;
    dom.progressText.textContent = `${percent}%`;
}

function updateStatusBadge(status) {
    if (!dom.statusBadge) return;
    const map = {
        'not-eligible': { text: 'Not Eligible', cls: 'badge-danger' },
        'needs-registration': { text: 'Needs Registration', cls: 'badge-warning' },
        'ready': { text: 'Ready to Vote', cls: 'badge-success' }
    };
    const info = map[status] || map['not-eligible'];
    dom.statusBadge.textContent = info.text;
    dom.statusBadge.className = 'status-badge ' + info.cls;
}

function setJourneyStep(stepId) {
    const steps = ['eligibility', 'registration', 'verification', 'voting'];
    let reached = true;
    steps.forEach(s => {
        const el = document.getElementById(`step-${s}`);
        if (!el) return;
        el.classList.remove('completed', 'active');
        if (reached) el.classList.add('completed');
        if (s === stepId) { reached = false; el.classList.add('active'); el.classList.remove('completed'); }
    });
}

function showAlert(message, type = 'info') {
    const el = document.createElement('div');
    el.className = `alert ${type}`;
    const icons = { success: 'check-circle', warning: 'warning', danger: 'warning-circle', info: 'info' };
    el.innerHTML = `<i class="ph ph-${icons[type] || 'info'}"></i> <span>${message}</span>`;
    dom.alertContainer.appendChild(el);
    setTimeout(() => { el.classList.add('fade-out'); setTimeout(() => el.remove(), 300); }, 4000);
}

/** Parse yes/no from user input, returns true/false/null */
function parseYesNo(text) {
    // English + Hindi, Bengali, Telugu, Marathi, Tamil, Urdu, Gujarati, Kannada, Odia, Malayalam, Punjabi, Assamese
    if (/^(yes|y|yeah|yep|sure|yup|हाँ|হ্যাঁ|అవును|होय|ஆம்|ہاں|હા|ಹೌದು|ହଁ|അതെ|ਹਾਂ|হয়)$/i.test(text.trim())) return true;
    if (/^(no|n|nope|nah|नहीं|না|లేదు|కాదు|नाही|இல்லை|نہیں|ના|ಇಲ್ಲ|ନା|ഇല്ല|ਨਹੀਂ|নহয়)$/i.test(text.trim())) return false;
    return null;
}

// =============================================================
// Voice Input (Web Speech API)
// =============================================================
function setupVoiceInput() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { dom.voiceBtn.style.display = 'none'; return; }

    const recognition = new SR();
    recognition.continuous = false;

    dom.voiceBtn.addEventListener('click', () => {
        // Dynamically get the current language from our custom dropdown
        const langDropdown = document.querySelector('.custom-translate-dropdown');
        const langCode = langDropdown ? langDropdown.value : 'en';
        
        const speechLangMap = {
            'en': 'en-IN', 'hi': 'hi-IN', 'bn': 'bn-IN', 'te': 'te-IN', 
            'mr': 'mr-IN', 'ta': 'ta-IN', 'ur': 'ur-IN', 'gu': 'gu-IN', 
            'kn': 'kn-IN', 'or': 'or-IN', 'ml': 'ml-IN', 'pa': 'pa-IN', 'as': 'as-IN'
        };
        
        recognition.lang = speechLangMap[langCode] || 'en-IN';
        
        dom.voiceBtn.style.color = 'var(--danger)';
        recognition.start();
    });

    recognition.onresult = (e) => {
        dom.userInput.value = e.results[0][0].transcript;
        dom.voiceBtn.style.color = '';
        dom.chatForm.dispatchEvent(new Event('submit'));
    };
    recognition.onerror = (e) => {
        dom.voiceBtn.style.color = '';
        if (e.error === 'no-speech') {
            showAlert("Didn't catch that. Try speaking clearly.", "warning");
        } else if (e.error === 'not-allowed') {
            showAlert("Microphone access blocked by browser.", "danger");
        } else {
            showAlert("Mic error: " + e.error + ". Please type.", "danger");
        }
    };
    recognition.onend = () => { dom.voiceBtn.style.color = ''; };
}
