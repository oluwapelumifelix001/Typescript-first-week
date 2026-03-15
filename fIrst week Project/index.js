/**
 * HABIT TRACKER - Complete Vanilla TypeScript Application
 * =======================================================
 * A simple habit tracking app using TypeScript and localStorage
 */
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
// ======================================================
// STEP 2: DEFAULT DATA (For first-time users)
// ======================================================
/**
 * Default habits to show when user opens app for first time
 * This gives them an idea of how the app works
 */
var DEFAULT_HABITS = [
    {
        id: crypto.randomUUID(), // Generates unique ID like "10000000-2000-4000-8000-160000000000"
        name: 'Meditate',
        frequency: 'daily',
        completedDates: [],
        createdAt: new Date().toISOString(),
        archived: false
    },
    {
        id: crypto.randomUUID(),
        name: 'Read for 30 minutes',
        frequency: 'daily',
        completedDates: [],
        createdAt: new Date().toISOString(),
        archived: false
    },
    {
        id: crypto.randomUUID(),
        name: 'Grocery shopping',
        frequency: 'weekly',
        completedDates: [],
        createdAt: new Date().toISOString(),
        archived: false
    }
];
// ======================================================
// STEP 3: STORAGE KEY (localStorage identifier)
// ======================================================
var STORAGE_KEY = 'habit-tracker-data'; // Key used in localStorage
// ======================================================
// STEP 4: UTILITY FUNCTIONS (Helper functions)
// ======================================================
/**
 * Gets today's date in YYYY-MM-DD format
 * Example: "2024-01-15"
 */
function getTodayDate() {
    var today = new Date();
    return today.toISOString().split('T')[0]; // Splits "2024-01-15T10:30:00.000Z" into ["2024-01-15", "10:30:00.000Z"]
}
/**
 * Formats a date for display in the UI
 * Example: "Monday, January 15, 2024"
 */
function getFormattedTodayDate() {
    return new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}
/**
 * Generates a unique ID for new habits
 * Using crypto.randomUUID() which is built into modern browsers
 */
function generateId() {
    return crypto.randomUUID();
}
// ======================================================
// STEP 5: STORAGE FUNCTIONS (localStorage operations)
// ======================================================
/**
 * Load habits from localStorage
 * If nothing exists, save and return default habits
 */
function loadHabits() {
    try {
        // Try to get data from localStorage
        var storedData = localStorage.getItem(STORAGE_KEY);
        if (storedData) {
            // Parse and return stored data
            return JSON.parse(storedData);
        }
        else {
            // No data found, save defaults and return them
            localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_HABITS));
            return DEFAULT_HABITS;
        }
    }
    catch (error) {
        // If anything goes wrong (corrupted data, etc.), return empty array
        console.error('Error loading habits:', error);
        return [];
    }
}
/**
 * Save habits to localStorage
 */
function saveHabits(habits) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
    }
    catch (error) {
        console.error('Error saving habits:', error);
    }
}
// ======================================================
// STEP 6: STREAK CALCULATION LOGIC (Core feature)
// ======================================================
/**
 * Calculate current streak based on completed dates
 * Streak = consecutive days from today going backwards
 *
 * Example: If today is Jan 15 and user completed on:
 * Jan 15, 14, 13, 12, 10 → streak = 3 (Jan 15,14,13)
 * Because Jan 11 is missing, streak stops at Jan 13
 */
function calculateStreak(completedDates) {
    // No completed dates = zero streak
    if (completedDates.length === 0)
        return 0;
    // Sort dates in descending order (newest first)
    // Example: ["2024-01-15", "2024-01-14", "2024-01-13", "2024-01-10"]
    var sortedDates = __spreadArray([], completedDates, true).sort().reverse();
    var today = getTodayDate();
    var streak = 0;
    var currentDate = new Date(today);
    // Keep checking days until we find a missing date
    while (true) {
        // Convert current date to YYYY-MM-DD format
        var dateStr = currentDate.toISOString().split('T')[0];
        // If this date exists in completed dates, increment streak
        if (sortedDates.includes(dateStr)) {
            streak++;
            // Move to previous day
            currentDate.setDate(currentDate.getDate() - 1);
        }
        else {
            // Found a missing date, streak ends
            break;
        }
    }
    return streak;
}
// ======================================================
// STEP 7: HABIT OPERATIONS (CRUD Functions)
// ======================================================
/**
 * CREATE: Add a new habit
 */
function addHabit(name, frequency) {
    // Get current habits
    var habits = loadHabits();
    // Create new habit object
    var newHabit = {
        id: generateId(),
        name: name.trim(), // Remove extra spaces
        frequency: frequency,
        completedDates: [],
        createdAt: new Date().toISOString(),
        archived: false
    };
    // Add to array and save
    habits.push(newHabit);
    saveHabits(habits);
    return habits;
}
/**
 * READ: Get all non-archived habits
 */
function getActiveHabits() {
    var habits = loadHabits();
    return habits.filter(function (habit) { return !habit.archived; });
}
/**
 * READ: Get all habits (including archived)
 */
function getAllHabits() {
    return loadHabits();
}
/**
 * UPDATE: Modify an existing habit
 */
function updateHabit(id, updates) {
    var habits = loadHabits();
    var index = habits.findIndex(function (h) { return h.id === id; });
    if (index !== -1) {
        // Merge existing habit with updates
        habits[index] = __assign(__assign({}, habits[index]), updates);
        saveHabits(habits);
    }
    return habits;
}
/**
 * DELETE: Permanently remove a habit
 */
function deleteHabit(id) {
    var habits = loadHabits();
    var filteredHabits = habits.filter(function (h) { return h.id !== id; });
    saveHabits(filteredHabits);
    return filteredHabits;
}
/**
 * ARCHIVE: Soft delete (hide from main view)
 */
function archiveHabit(id) {
    return updateHabit(id, { archived: true });
}
/**
 * UNARCHIVE: Restore an archived habit
 */
function unarchiveHabit(id) {
    return updateHabit(id, { archived: false });
}
/**
 * TOGGLE COMPLETE: Mark/unmark habit as completed for a specific date
 */
function toggleHabitCompletion(id, date) {
    var habits = loadHabits();
    var habit = habits.find(function (h) { return h.id === id; });
    if (!habit)
        return habits;
    var targetDate = date || getTodayDate();
    var dateIndex = habit.completedDates.indexOf(targetDate);
    if (dateIndex === -1) {
        // Date not found - add it (mark as complete)
        habit.completedDates.push(targetDate);
    }
    else {
        // Date found - remove it (mark as incomplete)
        habit.completedDates.splice(dateIndex, 1);
    }
    // Keep dates sorted for consistency
    habit.completedDates.sort();
    saveHabits(habits);
    return habits;
}
/**
 * Get habits with their calculated streaks
 * This is what we'll use for display
 */
function getHabitsWithStreak() {
    var habits = getActiveHabits();
    return habits.map(function (habit) { return (__assign(__assign({}, habit), { streak: calculateStreak(habit.completedDates) })); });
}
// ======================================================
// STEP 8: UI RENDERING (DOM Manipulation)
// ======================================================
/**
 * Check if a habit was completed today
 */
function isCompletedToday(habit) {
    var today = getTodayDate();
    return habit.completedDates.includes(today);
}
/**
 * Render a single habit card
 */
function createHabitCard(habit) {
    // Create main card container
    var card = document.createElement('div');
    card.className = 'habit-card';
    card.setAttribute('data-id', habit.id);
    // ----- Habit Title -----
    var title = document.createElement('h3');
    title.className = 'habit-title';
    title.textContent = habit.name;
    // ----- Frequency Badge -----
    var frequency = document.createElement('span');
    frequency.className = 'habit-frequency';
    frequency.textContent = habit.frequency === 'daily' ? '📅 Daily' : '📆 Weekly';
    // ----- Streak Display -----
    var streak = document.createElement('div');
    streak.className = 'habit-streak';
    streak.innerHTML = "\uD83D\uDD25 <strong>".concat(habit.streak, "</strong> ").concat(habit.streak === 1 ? 'day' : 'days', " streak");
    // ----- Today's Checkbox -----
    var checkboxContainer = document.createElement('label');
    checkboxContainer.className = 'habit-checkbox';
    var checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = isCompletedToday(habit);
    // Add event listener for checkbox
    checkbox.addEventListener('change', function () {
        toggleHabitCompletion(habit.id);
        renderApp(); // Re-render the entire app
    });
    checkboxContainer.appendChild(checkbox);
    checkboxContainer.appendChild(document.createTextNode(' Done today'));
    // ----- Action Buttons -----
    var actions = document.createElement('div');
    actions.className = 'habit-actions';
    // Archive button
    var archiveBtn = document.createElement('button');
    archiveBtn.className = 'archive-btn';
    archiveBtn.textContent = '📦 Archive';
    archiveBtn.addEventListener('click', function () {
        archiveHabit(habit.id);
        renderApp();
    });
    // Delete button
    var deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = '🗑️ Delete';
    deleteBtn.addEventListener('click', function () {
        if (confirm("Are you sure you want to delete \"".concat(habit.name, "\"?"))) {
            deleteHabit(habit.id);
            renderApp();
        }
    });
    actions.appendChild(archiveBtn);
    actions.appendChild(deleteBtn);
    // ----- Assemble Card -----
    card.appendChild(title);
    card.appendChild(frequency);
    card.appendChild(streak);
    card.appendChild(checkboxContainer);
    card.appendChild(actions);
    return card;
}
/**
 * Create the add habit form
 */
function createAddHabitForm() {
    var form = document.createElement('form');
    form.className = 'habit-form';
    form.id = 'add-habit-form';
    // Name input field
    var nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.placeholder = 'Enter habit name...';
    nameInput.required = true;
    nameInput.className = 'habit-input';
    // Frequency dropdown
    var select = document.createElement('select');
    select.className = 'habit-select';
    var dailyOption = document.createElement('option');
    dailyOption.value = 'daily';
    dailyOption.textContent = 'Daily';
    var weeklyOption = document.createElement('option');
    weeklyOption.value = 'weekly';
    weeklyOption.textContent = 'Weekly';
    select.appendChild(dailyOption);
    select.appendChild(weeklyOption);
    // Submit button
    var submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'submit-btn';
    submitBtn.textContent = '➕ Add Habit';
    // Add all elements to form
    form.appendChild(nameInput);
    form.appendChild(select);
    form.appendChild(submitBtn);
    // Handle form submission
    form.addEventListener('submit', function (event) {
        event.preventDefault(); // Prevent page reload
        var name = nameInput.value.trim();
        if (!name)
            return; // Don't add empty habits
        var frequency = select.value;
        addHabit(name, frequency);
        renderApp();
        // Reset form
        nameInput.value = '';
        select.value = 'daily';
    });
    return form;
}
/**
 * Render empty state (when no habits exist)
 */
function createEmptyState() {
    var emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    emptyState.innerHTML = "\n    <p>\u2728 No habits yet</p>\n    <p class=\"empty-sub\">Add your first habit above to get started!</p>\n  ";
    return emptyState;
}
// ======================================================
// STEP 9: MAIN RENDER FUNCTION
// ======================================================
/**
 * Main render function - updates the entire UI
 */
function renderApp() {
    // Get the app container
    var app = document.getElementById('app');
    if (!app)
        return;
    // Clear current content
    app.innerHTML = '';
    // Add the form at the top
    var form = createAddHabitForm();
    app.appendChild(form);
    // Add today's date header
    var dateHeader = document.createElement('div');
    dateHeader.className = 'date-header';
    dateHeader.textContent = getFormattedTodayDate();
    app.appendChild(dateHeader);
    // Get habits with streaks
    var habits = getHabitsWithStreak();
    // Show empty state if no habits
    if (habits.length === 0) {
        app.appendChild(createEmptyState());
        return;
    }
    // Create container for all habits
    var habitsContainer = document.createElement('div');
    habitsContainer.className = 'habits-container';
    // Add each habit card
    habits.forEach(function (habit) {
        habitsContainer.appendChild(createHabitCard(habit));
    });
    app.appendChild(habitsContainer);
    // Add stats footer
    var stats = document.createElement('div');
    stats.className = 'stats-footer';
    // Calculate some stats
    var totalCompleted = habits.reduce(function (sum, habit) {
        return sum + (isCompletedToday(habit) ? 1 : 0);
    }, 0);
    stats.innerHTML = "\n    <div>\uD83D\uDCCA ".concat(habits.length, " active ").concat(habits.length === 1 ? 'habit' : 'habits', "</div>\n    <div>\u2705 ").concat(totalCompleted, " completed today</div>\n  ");
    app.appendChild(stats);
}
// ======================================================
// STEP 10: STYLES (CSS-in-JS for simplicity)
// ======================================================
/**
 * Add all styles to the document
 */
function addStyles() {
    var style = document.createElement('style');
    style.textContent = "\n    /* Reset and base styles */\n    * {\n      margin: 0;\n      padding: 0;\n      box-sizing: border-box;\n    }\n    \n    body {\n      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;\n      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);\n      min-height: 100vh;\n      padding: 20px;\n    }\n    \n    .container {\n      max-width: 800px;\n      margin: 0 auto;\n      background: white;\n      border-radius: 16px;\n      box-shadow: 0 10px 40px rgba(0,0,0,0.1);\n      overflow: hidden;\n    }\n    \n    /* Header */\n    .app-header {\n      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);\n      color: white;\n      padding: 30px;\n      text-align: center;\n    }\n    \n    .app-header h1 {\n      font-size: 2.5rem;\n      margin-bottom: 10px;\n    }\n    \n    .app-header p {\n      opacity: 0.9;\n      font-size: 1.1rem;\n    }\n    \n    /* Main content */\n    #app {\n      padding: 30px;\n    }\n    \n    /* Form styles */\n    .habit-form {\n      display: flex;\n      gap: 12px;\n      margin-bottom: 30px;\n      flex-wrap: wrap;\n    }\n    \n    .habit-input {\n      flex: 1;\n      min-width: 250px;\n      padding: 14px;\n      border: 2px solid #e0e0e0;\n      border-radius: 10px;\n      font-size: 16px;\n      transition: border-color 0.3s;\n    }\n    \n    .habit-input:focus {\n      outline: none;\n      border-color: #667eea;\n    }\n    \n    .habit-select {\n      padding: 14px;\n      border: 2px solid #e0e0e0;\n      border-radius: 10px;\n      font-size: 16px;\n      background: white;\n      cursor: pointer;\n    }\n    \n    .submit-btn {\n      padding: 14px 28px;\n      background: #667eea;\n      color: white;\n      border: none;\n      border-radius: 10px;\n      font-size: 16px;\n      font-weight: 600;\n      cursor: pointer;\n      transition: background 0.3s, transform 0.2s;\n    }\n    \n    .submit-btn:hover {\n      background: #5a67d8;\n      transform: translateY(-2px);\n    }\n    \n    .submit-btn:active {\n      transform: translateY(0);\n    }\n    \n    /* Date header */\n    .date-header {\n      font-size: 1.3rem;\n      font-weight: 600;\n      color: #4a5568;\n      margin-bottom: 20px;\n      padding-bottom: 15px;\n      border-bottom: 3px solid #f0f0f0;\n    }\n    \n    /* Habits container */\n    .habits-container {\n      display: grid;\n      gap: 20px;\n      margin-bottom: 30px;\n    }\n    \n    /* Habit card */\n    .habit-card {\n      background: #f8fafc;\n      border-radius: 12px;\n      padding: 20px;\n      border-left: 6px solid #667eea;\n      box-shadow: 0 2px 10px rgba(0,0,0,0.05);\n      transition: transform 0.2s, box-shadow 0.2s;\n    }\n    \n    .habit-card:hover {\n      transform: translateY(-2px);\n      box-shadow: 0 4px 15px rgba(0,0,0,0.1);\n    }\n    \n    .habit-title {\n      font-size: 1.3rem;\n      color: #2d3748;\n      margin-bottom: 8px;\n      font-weight: 600;\n    }\n    \n    .habit-frequency {\n      display: inline-block;\n      padding: 4px 12px;\n      background: #e2e8f0;\n      border-radius: 20px;\n      font-size: 0.9rem;\n      color: #4a5568;\n      margin-bottom: 15px;\n    }\n    \n    .habit-streak {\n      font-size: 1.2rem;\n      color: #ed8936;\n      margin-bottom: 15px;\n      padding: 10px 0;\n      border-top: 1px dashed #e2e8f0;\n      border-bottom: 1px dashed #e2e8f0;\n    }\n    \n    .habit-streak strong {\n      font-size: 1.4rem;\n      color: #dd6b20;\n    }\n    \n    .habit-checkbox {\n      display: flex;\n      align-items: center;\n      gap: 10px;\n      margin-bottom: 20px;\n      cursor: pointer;\n      font-size: 1.1rem;\n      color: #4a5568;\n    }\n    \n    .habit-checkbox input[type=\"checkbox\"] {\n      width: 20px;\n      height: 20px;\n      cursor: pointer;\n      accent-color: #48bb78;\n    }\n    \n    .habit-actions {\n      display: flex;\n      gap: 12px;\n    }\n    \n    .habit-actions button {\n      padding: 8px 20px;\n      border: none;\n      border-radius: 8px;\n      font-size: 0.95rem;\n      cursor: pointer;\n      transition: all 0.2s;\n      font-weight: 500;\n    }\n    \n    .archive-btn {\n      background: #edf2f7;\n      color: #4a5568;\n    }\n    \n    .archive-btn:hover {\n      background: #e2e8f0;\n      transform: translateY(-1px);\n    }\n    \n    .delete-btn {\n      background: #feb2b2;\n      color: #c53030;\n    }\n    \n    .delete-btn:hover {\n      background: #fc8181;\n      color: white;\n      transform: translateY(-1px);\n    }\n    \n    /* Empty state */\n    .empty-state {\n      text-align: center;\n      padding: 60px 20px;\n      background: #f7fafc;\n      border-radius: 12px;\n      color: #718096;\n    }\n    \n    .empty-state p {\n      font-size: 1.3rem;\n      margin-bottom: 10px;\n    }\n    \n    .empty-sub {\n      font-size: 1rem !important;\n      color: #a0aec0;\n    }\n    \n    /* Stats footer */\n    .stats-footer {\n      display: flex;\n      justify-content: space-between;\n      padding: 20px;\n      background: #f7fafc;\n      border-radius: 10px;\n      color: #4a5568;\n      font-weight: 500;\n      margin-top: 20px;\n    }\n    \n    /* Responsive design */\n    @media (max-width: 600px) {\n      .app-header h1 {\n        font-size: 2rem;\n      }\n      \n      #app {\n        padding: 20px;\n      }\n      \n      .habit-form {\n        flex-direction: column;\n      }\n      \n      .habit-input, .habit-select, .submit-btn {\n        width: 100%;\n      }\n      \n      .stats-footer {\n        flex-direction: column;\n        gap: 10px;\n        text-align: center;\n      }\n    }\n  ";
    document.head.appendChild(style);
}
// ======================================================
// STEP 11: CREATE HEADER
// ======================================================
/**
 * Create the app header
 */
function createHeader() {
    var header = document.createElement('header');
    header.className = 'app-header';
    header.innerHTML = "\n    <h1>\uD83C\uDF31 Habit Tracker</h1>\n    <p>Build better habits, one day at a time</p>\n  ";
    return header;
}
// ======================================================
// STEP 12: INITIALIZE APP
// ======================================================
/**
 * Initialize the app when page loads
 */
function initApp() {
    // Add all styles
    addStyles();
    // Get the main container (created in index.html)
    var container = document.querySelector('.container');
    if (container) {
        // Add header
        container.appendChild(createHeader());
        // Create app container if it doesn't exist
        var appContainer = document.getElementById('app');
        if (!appContainer) {
            appContainer = document.createElement('div');
            appContainer.id = 'app';
            container.appendChild(appContainer);
        }
        // Render the app
        renderApp();
    }
    // Add keyboard shortcut (Ctrl+N or Cmd+N to focus input)
    document.addEventListener('keydown', function (event) {
        if ((event.ctrlKey || event.metaKey) && event.key === 'n') {
            event.preventDefault();
            var input = document.querySelector('.habit-input');
            if (input)
                input.focus();
        }
    });
}
// ======================================================
// STEP 13: START THE APP
// ======================================================
// Wait for DOM to be ready before starting
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
}
else {
    // DOM is already ready
    initApp();
}
