const API_KEY = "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"; 
const API_URL = "https://api.groq.com/openai/v1/chat/completions";

let uploadedText = "";
let currentQuizData = [];

// 1. Enter Key Support
document.getElementById('chatInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSend();
});

// 2. Sidebar Logic
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('sidebar-overlay').classList.toggle('show');
}

window.showPage = (id) => {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    document.getElementById(`page-${id}`).classList.add('active');
    document.getElementById(`btn-${id}`).classList.add('active');
    toggleSidebar();
};

// 3. File Handler
document.getElementById('fileInput').onchange = (e) => {
    const file = e.target.files[0];
    if(file) {
        document.getElementById('fileName').innerText = file.name;
        const reader = new FileReader();
        reader.onload = (res) => { 
            uploadedText = res.target.result;
            document.getElementById('summaryTextInput').value = "File Loaded: " + file.name;
        };
        reader.readAsText(file);
    }
};

// 4. Send Chat
function handleSend() {
    const input = document.getElementById('chatInput');
    const q = input.value.trim();
    if(!q) return;
    appendMsg(q, 'user');
    processAI('chat', q);
    input.value = "";
}

// 5. AI Engine
async function processAI(type, query = "") {
    let prompt = "";
    let context = "";

    if(type === 'chat') {
        prompt = "You are a helpful study tutor. Answer this doubt clearly:";
        context = query;
    } else {
        const pastedText = document.getElementById('summaryTextInput').value;
        context = (pastedText && !pastedText.startsWith("File Loaded:")) ? pastedText : uploadedText;
        
        if(!context) return alert("Please paste text or upload a file first d!");
        
        const display = type === 'summary' ? 'summaryContent' : 'quizContainer';
        document.getElementById(display).innerHTML = "EduPlus AI is thinking... ✨";
        
        if(type === 'summary') prompt = "Provide a deep summary covering 80% content in bullet points:";
        if(type === 'quiz') prompt = "Generate 10 MCQs based on this text. FORMAT EACH QUESTION LIKE THIS ON A SINGLE LINE: Question Text | A) Option | B) Option | C) Option | D) Option | CorrectLetter (e.g. A). Separate questions with a newline.";
    }

    try {
        const res = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": `Bearer ${API_KEY}` },
            body: JSON.stringify({
                model: "llama-3.1-8b-instant",
                messages: [{ role: "user", content: `${prompt} \n\n ${context}` }]
            })
        });
        const data = await res.json();
        const result = data.choices[0].message.content;

        if(type === 'summary') document.getElementById('summaryContent').innerHTML = result.replace(/\n/g, '<br>');
        if(type === 'quiz') renderQuiz(result);
        if(type === 'chat') appendMsg(result, 'bot');
    } catch(e) { alert("API Error! Key-ah check pannu d."); }
}

// 6. Quiz Rendering Fix
function renderQuiz(text) {
    const container = document.getElementById('quizContainer');
    container.innerHTML = "";
    currentQuizData = [];
    
    // Split lines and filter for valid quiz lines
    const lines = text.split('\n').filter(l => l.includes('|'));
    
    if(lines.length === 0) {
        container.innerHTML = "<p>Format mismatch. Please try generating again d.</p>";
        return;
    }

    lines.forEach((line, index) => {
        const p = line.split('|');
        if(p.length >= 6) {
            const correctAnswer = p[5].trim().toUpperCase().charAt(0);
            currentQuizData.push(correctAnswer);
            
            container.innerHTML += `
                <div class="quiz-block">
                    <p>${index+1}. ${p[0].trim()}</p>
                    <label><input type="radio" name="q${index}" value="A"> ${p[1].trim()}</label>
                    <label><input type="radio" name="q${index}" value="B"> ${p[2].trim()}</label>
                    <label><input type="radio" name="q${index}" value="C"> ${p[3].trim()}</label>
                    <label><input type="radio" name="q${index}" value="D"> ${p[4].trim()}</label>
                </div>`;
        }
    });
    
    document.getElementById('submitQuizBtn').style.display = "block";
    document.getElementById('startQuizBtn').style.display = "none";
}

function calculateScore() {
    let score = 0;
    currentQuizData.forEach((ans, i) => {
        const sel = document.querySelector(`input[name="q${i}"]:checked`);
        if(sel && sel.value === ans) score++;
    });
    const display = document.getElementById('scoreDisplay');
    display.style.display = "block";
    display.innerHTML = `Quiz Done! 🎯 Score: ${score} / ${currentQuizData.length}`;
}

function appendMsg(t, r) {
    const box = document.getElementById('chatBox');
    const div = document.createElement('div');
    div.className = `msg ${r}`;
    div.innerHTML = t.replace(/\n/g, '<br>');
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
}