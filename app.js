document.addEventListener('DOMContentLoaded', () => {

    // ---- Service Worker Registration ----
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('service-worker.js')
        .then(reg => console.log('Service Worker Registered:', reg.scope))
        .catch(err => console.error('Service Worker registration failed:', err));
    }

    // ---- Gamification Score Setup ----
    const scoreDisplay = document.getElementById('student-score');
    let currentScore = parseInt(localStorage.getItem('studentScore')) || 0;
    if(scoreDisplay) scoreDisplay.textContent = currentScore;

    function addPoints(points) {
        currentScore += points;
        localStorage.setItem('studentScore', currentScore);
        if(scoreDisplay) scoreDisplay.textContent = currentScore;
    }

    // ---- Localization Setup ----
    const userLang = navigator.language || 'en';
    const localizedTexts = {
        en: { welcome: "Welcome to STEM Gamified Learning!" },
        hi: { welcome: "STEM गेमिफाइड लर्निंग में आपका स्वागत है!" },
        or: { welcome: "STEM ଗେମିଫାଇଡ୍ ଲର୍ଣ୍ଣିଂକୁ ଆପଣଙ୍କୁ ସ୍ୱାଗତ!" }
    };

    if(document.getElementById('student-name'))
        document.getElementById('student-name').textContent = "Divine Alpha";

    if(document.querySelector('.hero-section h2'))
        document.querySelector('.hero-section h2').textContent =
            localizedTexts[userLang.split('-')[0]]?.welcome || localizedTexts['en'].welcome;

    // ---- Quiz Data ----
    const mathQuizQuestions = [
        { question: "What is 5 + 3?", options: ["6", "7", "8", "9"], answer: "8" },
        { question: "What is 12 ÷ 4?", options: ["2", "3", "4", "5"], answer: "3" },
        { question: "What is 7 × 6?", options: ["42", "36", "48", "40"], answer: "42" },
        { question: "What is 15 - 7?", options: ["8", "7", "9", "10"], answer: "8" },
        { question: "What is 9 + 6?", options: ["14", "15", "16", "13"], answer: "15" },
        { question: "What is 20 ÷ 5?", options: ["4", "5", "6", "3"], answer: "4" },
        { question: "What is 8 × 7?", options: ["54", "56", "58", "48"], answer: "56" },
        { question: "What is 18 - 9?", options: ["7", "8", "9", "10"], answer: "9" },
        { question: "What is 14 + 5?", options: ["18", "19", "20", "21"], answer: "19" },
        { question: "What is 16 ÷ 2?", options: ["6", "7", "8", "9"], answer: "8" }
    ];

    const sciencePuzzleQuestions = [
        { question: "What planet is known as the Red Planet?", options: ["Earth", "Mars", "Jupiter", "Venus"], answer: "Mars" },
        { question: "Water freezes at what temperature (°C)?", options: ["0", "32", "-10", "100"], answer: "0" },
        { question: "What gas do plants use for photosynthesis?", options: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"], answer: "Carbon Dioxide" },
        { question: "What is the chemical symbol for water?", options: ["HO", "H2O", "OH2", "O2H"], answer: "H2O" },
        { question: "What organ pumps blood throughout the body?", options: ["Lungs", "Brain", "Heart", "Liver"], answer: "Heart" },
        { question: "What force keeps us on the ground?", options: ["Magnetism", "Friction", "Gravity", "Electrostatic"], answer: "Gravity" },
        { question: "What is the boiling point of water (°C)?", options: ["90", "95", "100", "105"], answer: "100" },
        { question: "What organ helps us breathe?", options: ["Heart", "Lungs", "Stomach", "Kidneys"], answer: "Lungs" },
        { question: "What is the center of an atom called?", options: ["Electron", "Proton", "Nucleus", "Neutron"], answer: "Nucleus" },
        { question: "What is the unit of electric current?", options: ["Volt", "Ampere", "Ohm", "Watt"], answer: "Ampere" }
    ];

    const engineeringChallengeQuestions = [
        { question: "What material is commonly used for electrical insulation?", options: ["Copper", "Aluminum", "Rubber", "Steel"], answer: "Rubber" },
        { question: "What is the basic unit of a circuit?", options: ["Resistor", "Transistor", "Capacitor", "Ohm"], answer: "Resistor" },
        { question: "Which energy converts in an electric motor?", options: ["Chemical to Mechanical", "Electrical to Mechanical", "Thermal to Electrical", "Mechanical to Electrical"], answer: "Electrical to Mechanical" },
        { question: "What is used to amplify electrical signals?", options: ["Diode", "Resistor", "Transistor", "Inductor"], answer: "Transistor" },
        { question: "What do you use to store energy in a circuit?", options: ["Resistor", "Capacitor", "Inductor", "Diode"], answer: "Capacitor" },
        { question: "What is Ohm's law formula?", options: ["V = IR", "P = IV", "E = MC²", "F = ma"], answer: "V = IR" },
        { question: "Which device converts AC to DC?", options: ["Transformer", "Rectifier", "Generator", "Inverter"], answer: "Rectifier" },
        { question: "What is a common power source for small electronics?", options: ["Battery", "Generator", "Capacitor", "Solar Panel"], answer: "Battery" },
        { question: "What protects circuits from overcurrent?", options: ["Resistor", "Capacitor", "Fuse", "Diode"], answer: "Fuse" },
        { question: "Which tool measures voltage?", options: ["Ammeter", "Voltmeter", "Ohmmeter", "Wattmeter"], answer: "Voltmeter" }
    ];

    // ---- Quiz State Variables ----
    let currentQuestionIndex = 0;
    let quizUserScore = 0;

    // ---- Quiz Functions ----
    function showQuestion() {
        const questionObj = currentQuizArray[currentQuestionIndex];
        const container = document.getElementById('quiz-container');
        if (!container) return;

        container.innerHTML = `
            <h3 id="quiz-question">${questionObj.question}</h3>
            <div id="quiz-options"></div>
            <button id="next-btn">Next</button>
        `;

        const optionsDiv = document.getElementById('quiz-options');
        questionObj.options.forEach(option => {
            const btn = document.createElement('button');
            btn.textContent = option;
            btn.className = 'quiz-option';
            btn.onclick = () => checkAnswer(option);
            optionsDiv.appendChild(btn);
        });

        document.getElementById('next-btn').style.display = 'none';
    }

    function checkAnswer(selectedOption) {
        const correctAnswer = currentQuizArray[currentQuestionIndex].answer;

        if (selectedOption === correctAnswer) quizUserScore += 10;

        document.getElementById('next-btn').style.display = 'block';

        document.getElementById('next-btn').onclick = () => {
            currentQuestionIndex++;
            if (currentQuestionIndex < currentQuizArray.length) showQuestion();
            else {
                alert(`🎉 Quiz complete! You scored ${quizUserScore} points.`);
                addPoints(quizUserScore);
                currentQuestionIndex = 0;
                quizUserScore = 0;
                document.getElementById('quiz-container').innerHTML = '';
            }
        };
    }

    // ---- Multi-page Quiz Setup ----
    const urlParams = new URLSearchParams(window.location.search);
    const quizType = urlParams.get('quiz');
    let currentQuizArray = [];

    if (quizType === 'math') currentQuizArray = mathQuizQuestions;
    else if (quizType === 'science') currentQuizArray = sciencePuzzleQuestions;
    else if (quizType === 'engineering') currentQuizArray = engineeringChallengeQuestions;

    if (currentQuizArray.length > 0) showQuestion();

    // ---- Back to Home Button ----
    const backBtn = document.getElementById('back-home-btn');
    if (backBtn) backBtn.addEventListener('click', () => {
        window.location.href = 'index.html';
    });

});
