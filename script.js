// DOM Elements
const loginContainer = document.getElementById('login-container');
const homeContainer = document.getElementById('home-container');
const historyContainer = document.getElementById('history-container');
const reviewContainer = document.getElementById('review-container');
const leaderboardContainer = document.getElementById('leaderboard-container');
const categoryContainer = document.getElementById('category-container');
const quizWrapper = document.getElementById('quiz-wrapper');
const backgroundShapesContainer = document.getElementById('background-shapes');

const loginBtn = document.getElementById('login-btn');
const guestBtn = document.getElementById('guest-btn');
const usernameInput = document.getElementById('username');
const usernameErrorEl = document.getElementById('username-error');
const welcomeMessage = document.getElementById('welcome-message');

const startQuizBtn = document.getElementById('start-quiz-btn');
const historyBtn = document.getElementById('history-btn');
const leaderboardBtn = document.getElementById('leaderboard-btn');
const logoutBtn = document.getElementById('logout-btn');

const historyList = document.getElementById('history-list');
const backToHomeFromHistoryBtn = document.getElementById('back-to-home-from-history-btn');
const clearHistoryBtn = document.getElementById('clear-history-btn');

const reviewList = document.getElementById('review-list');
const backToHistoryBtn = document.getElementById('back-to-history-btn');

const leaderboardBody = document.getElementById('leaderboard-body');
const backToHomeFromLeaderboardBtn = document.getElementById('back-to-home-from-leaderboard-btn');
const clearLeaderboardBtn = document.getElementById('clear-leaderboard-btn');

const categorySelect = document.getElementById('category-select');
const difficultySelect = document.getElementById('difficulty-select');
const startSelectedQuizBtn = document.getElementById('start-selected-quiz-btn');
const backToHomeBtn = document.getElementById('back-to-home-btn');

const loader = document.getElementById('loader');
const errorMessage = document.getElementById('error-message');
const quizContainer = document.getElementById('quiz-container');
const resultContainer = document.getElementById('result-container');

const questionNumberEl = document.getElementById('question-number');
const totalQuestionsEl = document.getElementById('total-questions');
const scoreEl = document.getElementById('score');
const questionWrapper = document.getElementById('question-wrapper');
const questionEl = document.getElementById('question');
const optionsEl = document.getElementById('options');
const nextBtn = document.getElementById('next-btn');
const retryBtn = document.getElementById('retry-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const backToHomeResultsBtn = document.getElementById('back-to-home-results-btn');
const finalScoreEl = document.getElementById('final-score');
const resultMessageEl = document.getElementById('result-message');
const timerEl = document.getElementById('timer');
const timerWrapper = document.getElementById('timer-wrapper');

// State
let questions = [];
let userAnswers = [];
let currentQuestionIndex = 0;
let score = 0;
let username = 'Guest';
let selectedCategory = null;
let selectedDifficulty = null;
let timer;
const TIME_LIMIT = 30;
let timeLeft = TIME_LIMIT;

let activeScreen = loginContainer;

// Functions
const createBackgroundShapes = () => {
    const colors = ['#dbeafe', '#fce7f3', '#dcfce7', '#ffedd5'];
    for (let i = 0; i < 15; i++) {
        const shape = document.createElement('div');
        shape.className = 'shape';
        const size = Math.random() * 80 + 20; // 20px to 100px
        shape.style.width = `${size}px`;
        shape.style.height = `${size}px`;
        shape.style.left = `${Math.random() * 100}vw`;
        shape.style.animationDelay = `${Math.random() * 5}s`;
        shape.style.animationDuration = `${Math.random() * 15 + 15}s`; // 15s to 30s
        shape.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        shape.style.opacity = Math.random() * 0.5 + 0.2; // 0.2 to 0.7
        backgroundShapesContainer.appendChild(shape);
    }
};

const switchScreen = (newScreen) => {
    activeScreen.classList.add('hidden');
    newScreen.classList.remove('hidden');
    activeScreen = newScreen;
}

const checkSelections = () => {
    if (selectedCategory && selectedDifficulty) {
        startSelectedQuizBtn.disabled = false;
    } else {
        startSelectedQuizBtn.disabled = true;
    }
};

const fetchQuestions = async (categoryId, difficulty) => {
    switchScreen(quizWrapper);
    show(loader);
    hide(errorMessage);
    hide(quizContainer);
    hide(resultContainer);
    
    try {
        const response = await fetch(`https://opentdb.com/api.php?amount=10&type=multiple&category=${categoryId}&difficulty=${difficulty}`);
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        if(data.response_code === 1) { // No results
             throw new Error('No questions found for the selected category and difficulty. Please try a different combination.');
        }
        if(data.response_code !== 0) {
            throw new Error('API returned an error code: ' + data.response_code);
        }
        questions = data.results.map(q => ({
            ...q,
            answers: shuffleArray([...q.incorrect_answers, q.correct_answer])
        }));
        startQuiz();
    } catch (error) {
        console.error('Failed to fetch questions:', error);
        hide(loader);
        show(errorMessage);
        errorMessage.querySelector('p.text-gray-500').textContent = error.message;
    }
};

const startQuiz = () => {
    hide(loader);
    hide(errorMessage);
    show(quizContainer);
    
    currentQuestionIndex = 0;
    score = 0;
    userAnswers = [];
    scoreEl.textContent = score;
    totalQuestionsEl.textContent = questions.length;
    showQuestion();
};

const showQuestion = () => {
    resetState();
    startTimer();
    const question = questions[currentQuestionIndex];
    questionNumberEl.textContent = currentQuestionIndex + 1;
    
    questionWrapper.classList.remove('animate-slideIn');
    void questionWrapper.offsetWidth; // Trigger reflow to restart animation
    questionWrapper.classList.add('animate-slideIn');
    questionEl.innerHTML = question.question; // Use innerHTML to render HTML entities
    
    question.answers.forEach((answer, index) => {
        const button = document.createElement('button');
        button.innerHTML = answer;
        button.className = 'option-btn w-full bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white p-3 rounded-lg border-2 border-gray-200 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 opacity-0';
        button.style.animation = `slideIn 0.3s ease-out ${0.1 * index}s forwards`;
        button.addEventListener('click', () => selectOption(button, answer));
        optionsEl.appendChild(button);
    });
};

const selectOption = (button, selectedAnswer) => {
    resetTimer();
    const isCorrect = selectedAnswer === questions[currentQuestionIndex].correct_answer;
    userAnswers[currentQuestionIndex] = selectedAnswer;

    Array.from(optionsEl.children).forEach(btn => {
        btn.disabled = true;
        if (btn.innerHTML === questions[currentQuestionIndex].correct_answer) {
            btn.classList.add('correct');
        }
    });

    if (isCorrect) {
        score += 10;
        scoreEl.textContent = score;
    } else {
        button.classList.add('incorrect');
    }

    nextBtn.disabled = false;
};

const showResults = () => {
    hide(quizContainer);
    show(resultContainer);
    finalScoreEl.textContent = score;
    
    saveQuizResult();
    updateLeaderboard();

    let message = '';
    const percentage = (score / (questions.length * 10)) * 100;
    if (percentage === 100) {
        message = `Perfect score, ${username}! You're a trivia master!`;
    } else if (percentage >= 70) {
        message = `Great job, ${username}! You really know your stuff.`;
    } else if (percentage >= 40) {
        message = `Not bad, ${username}! Keep practicing.`;
    } else {
        message = `Better luck next time, ${username}!`;
    }
    resultMessageEl.textContent = message;
};

const resetState = () => {
    resetTimer();
    nextBtn.disabled = true;
    while (optionsEl.firstChild) {
        optionsEl.removeChild(optionsEl.firstChild);
    }
};

const handleTimeUp = () => {
    userAnswers[currentQuestionIndex] = null; // No answer
    Array.from(optionsEl.children).forEach(btn => {
        btn.disabled = true;
        if (btn.innerHTML === questions[currentQuestionIndex].correct_answer) {
            btn.classList.add('correct');
        }
    });
    nextBtn.disabled = false;
};

const resetTimer = () => {
    clearInterval(timer);
};

const startTimer = () => {
    timeLeft = TIME_LIMIT;
    timerEl.textContent = timeLeft;
    timerWrapper.classList.remove('text-red-500', 'animate-blink');
    timerWrapper.classList.add('text-green-500');

    timer = setInterval(() => {
        timeLeft--;
        timerEl.textContent = timeLeft;
        if (timeLeft <= 10) {
            timerWrapper.classList.remove('text-green-500');
            timerWrapper.classList.add('text-red-500', 'animate-blink');
        }
        if (timeLeft < 0) {
            resetTimer();
            handleTimeUp();
        }
    }, 1000);
};

const handleNextQuestion = () => {
    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
        showQuestion();
    } else {
        showResults();
    }
};

const shuffleArray = (array) => {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
};

const hide = (element) => element.classList.add('hidden');
const show = (element) => element.classList.remove('hidden');

const shakeLogin = () => {
    loginContainer.classList.add('animate-shake');
    usernameInput.focus();
    setTimeout(() => {
        loginContainer.classList.remove('animate-shake');
    }, 500);
};

const handleLogin = () => {
    hide(usernameErrorEl);
    const enteredUsername = usernameInput.value.trim();
    const lettersOnlyRegex = /^[a-zA-Z]+$/;

    if (!enteredUsername) {
        usernameErrorEl.textContent = 'Please enter a username.';
        show(usernameErrorEl);
        shakeLogin();
        return;
    }

    if (enteredUsername.length < 4) {
        usernameErrorEl.textContent = 'Username must be at least 4 letters.';
        show(usernameErrorEl);
        shakeLogin();
        return;
    }

    if (!lettersOnlyRegex.test(enteredUsername)) {
        usernameErrorEl.textContent = 'Username must only contain letters.';
        show(usernameErrorEl);
        shakeLogin();
        return;
    }

    username = enteredUsername;
    welcomeMessage.textContent = `Welcome, ${username}!`;
    switchScreen(homeContainer);
};

const handleGuestLogin = () => {
    username = 'Guest';
    welcomeMessage.textContent = `Welcome, ${username}!`;
    usernameInput.value = ''; // Clear the input
    hide(usernameErrorEl);
    switchScreen(homeContainer);
};

const getCategoryNameById = (id) => {
    const option = categorySelect.querySelector(`option[value="${id}"]`);
    return option ? option.textContent : 'Unknown';
};

const saveQuizResult = () => {
    const history = JSON.parse(localStorage.getItem('quizHistory')) || [];
    const result = {
        category: getCategoryNameById(selectedCategory),
        difficulty: selectedDifficulty,
        score: score,
        date: new Date().toLocaleString(),
        questions: questions,
        userAnswers: userAnswers,
    };
    history.unshift(result); // Add to the beginning
    localStorage.setItem('quizHistory', JSON.stringify(history));
};

const displayHistory = () => {
    const history = JSON.parse(localStorage.getItem('quizHistory')) || [];
    historyList.innerHTML = ''; // Clear previous list
    if (history.length === 0) {
        historyList.innerHTML = '<p class="text-center text-slate-400">No history yet. Play a quiz to see your results!</p>';
        return;
    }
    history.forEach((result, index) => {
        const item = document.createElement('div');
        item.className = 'bg-slate-700 p-4 rounded-lg flex justify-between items-center';
        item.innerHTML = `
            <div>
                <p class="font-bold text-lg">${result.category} <span class="text-sm font-normal capitalize text-slate-300">(${result.difficulty})</span></p>
                <p class="text-xs text-slate-400 mt-1">${result.date}</p>
            </div>
            <div class="text-right">
                 <p class="font-bold text-xl text-blue-400 mb-2">${result.score}</p>
                 <button data-history-index="${index}" class="review-btn bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold py-1 px-3 rounded-md transition-transform transform hover:scale-105">Review</button>
            </div>
        `;
        historyList.appendChild(item);
    });
};

const displayReview = (quizResult) => {
    reviewList.innerHTML = '';
    quizResult.questions.forEach((q, index) => {
        const userAnswer = quizResult.userAnswers[index];
        const isCorrect = userAnswer === q.correct_answer;
        const questionDiv = document.createElement('div');
        questionDiv.className = 'bg-slate-700 p-4 rounded-lg';
        
        let optionsHtml = q.answers.map(answer => {
            let classes = 'block p-2 rounded-md mt-1 text-sm';
            if (answer === q.correct_answer) {
                classes += ' bg-green-500/30 text-green-300'; // Correct answer
            } else if (answer === userAnswer) {
                classes += ' bg-red-500/30 text-red-300'; // Incorrect user answer
            } else {
                 classes += ' bg-slate-600';
            }
            return `<li class="${classes}">${answer}</li>`;
        }).join('');

        questionDiv.innerHTML = `
            <p class="font-semibold text-lg">${index + 1}. <span class="font-normal">${q.question}</span></p>
            <ul class="list-none mt-2 space-y-1">${optionsHtml}</ul>
            <p class="mt-2 text-xs text-slate-400">Your answer: ${userAnswer || 'Not answered'}</p>
        `;
        reviewList.appendChild(questionDiv);
    });
};

const updateLeaderboard = () => {
    const leaderboard = JSON.parse(localStorage.getItem('quizLeaderboard')) || [];
    const newScore = {
        username: username,
        score: score,
        category: getCategoryNameById(selectedCategory),
        difficulty: selectedDifficulty
    };
    leaderboard.push(newScore);
    leaderboard.sort((a, b) => b.score - a.score); // Sort descending
    const topScores = leaderboard.slice(0, 10); // Keep only top 10
    localStorage.setItem('quizLeaderboard', JSON.stringify(topScores));
};

const displayLeaderboard = () => {
    const leaderboard = JSON.parse(localStorage.getItem('quizLeaderboard')) || [];
    leaderboardBody.innerHTML = ''; // Clear previous list
    if (leaderboard.length === 0) {
        const row = leaderboardBody.insertRow();
        const cell = row.insertCell();
        cell.colSpan = 5;
        cell.className = 'text-center p-4 text-slate-400';
        cell.textContent = 'Leaderboard is empty. Play a quiz to get on the board!';
        return;
    }
    leaderboard.forEach((entry, index) => {
        const row = leaderboardBody.insertRow();
        row.className = 'border-b border-slate-700 hover:bg-slate-600/50';
        row.innerHTML = `
            <td class="p-3 font-bold">${index + 1}</td>
            <td class="p-3">${entry.username}</td>
            <td class="p-3 font-bold text-blue-400">${entry.score}</td>
            <td class="p-3">${entry.category}</td>
            <td class="p-3 capitalize">${entry.difficulty}</td>
        `;
    });
};

// Event Listeners
loginBtn.addEventListener('click', handleLogin);
guestBtn.addEventListener('click', handleGuestLogin);
usernameInput.addEventListener('keyup', (event) => {
    if (event.key === 'Enter') {
        handleLogin();
    }
});

startQuizBtn.addEventListener('click', () => switchScreen(categoryContainer));

historyBtn.addEventListener('click', () => {
    displayHistory();
    switchScreen(historyContainer);
});

historyList.addEventListener('click', (e) => {
    if (e.target.classList.contains('review-btn')) {
        const index = e.target.dataset.historyIndex;
        const history = JSON.parse(localStorage.getItem('quizHistory'));
        const quizResult = history[index];
        displayReview(quizResult);
        switchScreen(reviewContainer);
    }
});

leaderboardBtn.addEventListener('click', () => {
    displayLeaderboard();
    switchScreen(leaderboardContainer);
});

backToHomeFromHistoryBtn.addEventListener('click', () => switchScreen(homeContainer));

clearHistoryBtn.addEventListener('click', () => {
    localStorage.removeItem('quizHistory');
    displayHistory(); // Refresh the display
});

backToHistoryBtn.addEventListener('click', () => switchScreen(historyContainer));

backToHomeFromLeaderboardBtn.addEventListener('click', () => switchScreen(homeContainer));

clearLeaderboardBtn.addEventListener('click', () => {
    localStorage.removeItem('quizLeaderboard');
    displayLeaderboard(); // Refresh the display
});

categorySelect.addEventListener('change', () => {
    selectedCategory = categorySelect.value;
    checkSelections();
});

difficultySelect.addEventListener('change', () => {
    selectedDifficulty = difficultySelect.value;
    checkSelections();
});


startSelectedQuizBtn.addEventListener('click', () => {
    fetchQuestions(selectedCategory, selectedDifficulty);
});

backToHomeBtn.addEventListener('click', () => switchScreen(homeContainer));

logoutBtn.addEventListener('click', () => {
    usernameInput.value = '';
    switchScreen(loginContainer);
});

nextBtn.addEventListener('click', handleNextQuestion);
retryBtn.addEventListener('click', () => {
    switchScreen(categoryContainer);
    errorMessage.querySelector('p.text-gray-500').textContent = 'Could not fetch quiz questions. Please check your connection and try again.';
});
playAgainBtn.addEventListener('click', () => {
    // Reset selections
    selectedCategory = null;
    selectedDifficulty = null;
    categorySelect.selectedIndex = 0;
    difficultySelect.selectedIndex = 0;
    checkSelections(); // Disables the start button
    switchScreen(categoryContainer);
});
backToHomeResultsBtn.addEventListener('click', () => switchScreen(homeContainer));

// Initialize App
createBackgroundShapes();
