/**
 * HABIT TRACKER - Complete Vanilla TypeScript Application
 * =======================================================
 * A simple habit tracking app using TypeScript and localStorage
 */

// ======================================================
// STEP 1: TYPE DEFINITIONS (Our data shapes)
// ======================================================

/**
 * Habit interface - defines what a habit looks like in our app
 */
interface Habit {
    id: string;              // Unique identifier (e.g., "123e4567-e89b-12d3-a456-426614174000")
    name: string;            // Habit name (e.g., "Meditate", "Read", "Exercise")
    frequency: 'daily' | 'weekly';  // How often to do it
    completedDates: string[]; // Array of dates when completed (format: "YYYY-MM-DD")
    createdAt: string;       // When habit was created (ISO string)
    archived: boolean;       // Soft delete - hide instead of permanently delete
}

/**
 * Extended Habit type that includes calculated streak
 * We use this when displaying habits to show current streak
 */
interface HabitWithStreak extends Habit {
    streak: number;          // Current consecutive days completed
}

// ======================================================
// STEP 2: DEFAULT DATA (For first-time users)
// ======================================================

/**
 * Default habits to show when user opens app for first time
 * This gives them an idea of how the app works
 */
const DEFAULT_HABITS: Habit[] = [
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

const STORAGE_KEY = 'habit-tracker-data'; // Key used in localStorage

// ======================================================
// STEP 4: UTILITY FUNCTIONS (Helper functions)
// ======================================================

/**
 * Gets today's date in YYYY-MM-DD format
 * Example: "2024-01-15"
 */


function getTodayDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0]; // Splits "2024-01-15T10:30:00.000Z" into ["2024-01-15", "10:30:00.000Z"]
}


/**
 * Formats a date for display in the UI
 * Example: "Monday, January 15, 2024"
 */




function getFormattedTodayDate(): string {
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


function generateId(): string {
    return crypto.randomUUID();
}

// ======================================================
// STEP 5: STORAGE FUNCTIONS (localStorage operations)
// ======================================================

/**
 * Load habits from localStorage
 * If nothing exists, save and return default habits
 */


function loadHabits(): Habit[] {
    try {
        // Try to get data from localStorage
        const storedData = localStorage.getItem(STORAGE_KEY);

        if (storedData) {
            // Parse and return stored data
            return JSON.parse(storedData);
        } else {
            // No data found, save defaults and return them
            localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_HABITS));
            return DEFAULT_HABITS;
        }
    } catch (error) {
        // If anything goes wrong (corrupted data, etc.), return empty array
        console.error('Error loading habits:', error);
        return [];
    }
}

/**
 * Save habits to localStorage
 */
function saveHabits(habits: Habit[]): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
    } catch (error) {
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


function calculateStreak(completedDates: string[]): number {
    // No completed dates = zero streak
    if (completedDates.length === 0) return 0;

    // Sort dates in descending order (newest first)
    // Example: ["2024-01-15", "2024-01-14", "2024-01-13", "2024-01-10"]
    const sortedDates = [...completedDates].sort().reverse();

    const today = getTodayDate();
    let streak = 0;
    let currentDate = new Date(today);

    // Keep checking days until we find a missing date
    while (true) {
        // Convert current date to YYYY-MM-DD format
        const dateStr = currentDate.toISOString().split('T')[0];

        // If this date exists in completed dates, increment streak
        if (sortedDates.includes(dateStr)) {
            streak++;
            // Move to previous day
            currentDate.setDate(currentDate.getDate() - 1);
        } else {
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


function addHabit(name: string, frequency: 'daily' | 'weekly'): Habit[] {
    // Get current habits
    const habits = loadHabits();

    // Create new habit object
    const newHabit: Habit = {
        id: generateId(),
        name: name.trim(), // Remove extra spaces
        frequency,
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


function getActiveHabits(): Habit[] {
    const habits = loadHabits();
    return habits.filter(habit => !habit.archived);
}

/**
 * READ: Get all habits (including archived)
 */
function getAllHabits(): Habit[] {
    return loadHabits();
}

/**
 * UPDATE: Modify an existing habit
 */

function updateHabit(id: string, updates: Partial<Omit<Habit, 'id'>>): Habit[] {
    const habits = loadHabits();
    const index = habits.findIndex(h => h.id === id);

    if (index !== -1) {
        // Merge existing habit with updates
        habits[index] = { ...habits[index], ...updates };
        saveHabits(habits);
    }

    return habits;
}

/**
 * DELETE: Permanently remove a habit
 */
function deleteHabit(id: string): Habit[] {
    const habits = loadHabits();
    const filteredHabits = habits.filter(h => h.id !== id);
    saveHabits(filteredHabits);
    return filteredHabits;
}

/**
 * ARCHIVE: Soft delete (hide from main view)
 */
function archiveHabit(id: string): Habit[] {
    return updateHabit(id, { archived: true });
}

/**
 * UNARCHIVE: Restore an archived habit
 */
function unarchiveHabit(id: string): Habit[] {
    return updateHabit(id, { archived: false });
}

/**
 * TOGGLE COMPLETE: Mark/unmark habit as completed for a specific date
 */
function toggleHabitCompletion(id: string, date?: string): Habit[] {
    const habits = loadHabits();
    const habit = habits.find(h => h.id === id);

    if (!habit) return habits;

    const targetDate = date || getTodayDate();
    const dateIndex = habit.completedDates.indexOf(targetDate);

    if (dateIndex === -1) {
        // Date not found - add it (mark as complete)
        habit.completedDates.push(targetDate);
    } else {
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
function getHabitsWithStreak(): HabitWithStreak[] {
    const habits = getActiveHabits();

    return habits.map(habit => ({
        ...habit,
        streak: calculateStreak(habit.completedDates)
    }));
}

// ======================================================
// STEP 8: UI RENDERING (DOM Manipulation)
// ======================================================

/**
 * Check if a habit was completed today
 */
function isCompletedToday(habit: Habit): boolean {
    const today = getTodayDate();
    return habit.completedDates.includes(today);
}

/**
 * Render a single habit card
 */
function createHabitCard(habit: HabitWithStreak): HTMLElement {
    // Create main card container
    const card = document.createElement('div');
    card.className = 'habit-card';
    card.setAttribute('data-id', habit.id);

    // ----- Habit Title -----
    const title = document.createElement('h3');
    title.className = 'habit-title';
    title.textContent = habit.name;

    // ----- Frequency Badge -----
    const frequency = document.createElement('span');
    frequency.className = 'habit-frequency';
    frequency.textContent = habit.frequency === 'daily' ? '📅 Daily' : '📆 Weekly';

    // ----- Streak Display -----
    const streak = document.createElement('div');
    streak.className = 'habit-streak';
    streak.innerHTML = `🔥 <strong>${habit.streak}</strong> ${habit.streak === 1 ? 'day' : 'days'} streak`;

    // ----- Today's Checkbox -----
    const checkboxContainer = document.createElement('label');
    checkboxContainer.className = 'habit-checkbox';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = isCompletedToday(habit);

    // Add event listener for checkbox
    checkbox.addEventListener('change', () => {
        toggleHabitCompletion(habit.id);
        renderApp(); // Re-render the entire app
    });

    checkboxContainer.appendChild(checkbox);
    checkboxContainer.appendChild(document.createTextNode(' Done today'));

    // ----- Action Buttons -----
    const actions = document.createElement('div');
    actions.className = 'habit-actions';

    // Archive button
    const archiveBtn = document.createElement('button');
    archiveBtn.className = 'archive-btn';
    archiveBtn.textContent = '📦 Archive';
    archiveBtn.addEventListener('click', () => {
        archiveHabit(habit.id);
        renderApp();
    });

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = '🗑️ Delete';
    deleteBtn.addEventListener('click', () => {
        if (confirm(`Are you sure you want to delete "${habit.name}"?`)) {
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
function createAddHabitForm(): HTMLElement {
    const form = document.createElement('form');
    form.className = 'habit-form';
    form.id = 'add-habit-form';

    // Name input field
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.placeholder = 'Enter habit name...';
    nameInput.required = true;
    nameInput.className = 'habit-input';

    // Frequency dropdown
    const select = document.createElement('select');
    select.className = 'habit-select';

    const dailyOption = document.createElement('option');
    dailyOption.value = 'daily';
    dailyOption.textContent = 'Daily';

    const weeklyOption = document.createElement('option');
    weeklyOption.value = 'weekly';
    weeklyOption.textContent = 'Weekly';

    select.appendChild(dailyOption);
    select.appendChild(weeklyOption);

    // Submit button
    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'submit-btn';
    submitBtn.textContent = '➕ Add Habit';

    // Add all elements to form
    form.appendChild(nameInput);
    form.appendChild(select);
    form.appendChild(submitBtn);

    // Handle form submission
    form.addEventListener('submit', (event) => {
        event.preventDefault(); // Prevent page reload

        const name = nameInput.value.trim();
        if (!name) return; // Don't add empty habits

        const frequency = select.value as 'daily' | 'weekly';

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
function createEmptyState(): HTMLElement {
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    emptyState.innerHTML = `
    <p>No habits yet</p>
    <p class="empty-sub">Add your first habit above to get started!</p>
  `;
    return emptyState;
}

// ======================================================
// STEP 9: MAIN RENDER FUNCTION
// ======================================================

/**
 * Main render function - updates the entire UI
 */
function renderApp(): void {
    // Get the app container
    const app = document.getElementById('app');
    if (!app) return;

    // Clear current content
    app.innerHTML = '';

    // Add the form at the top
    const form = createAddHabitForm();
    app.appendChild(form);

    // Add today's date header
    const dateHeader = document.createElement('div');
    dateHeader.className = 'date-header';
    dateHeader.textContent = getFormattedTodayDate();
    app.appendChild(dateHeader);

    // Get habits with streaks
    const habits = getHabitsWithStreak();

    // Show empty state if no habits
    if (habits.length === 0) {
        app.appendChild(createEmptyState());
        return;
    }

    // Create container for all habits
    const habitsContainer = document.createElement('div');
    habitsContainer.className = 'habits-container';

    // Add each habit card
    habits.forEach(habit => {
        habitsContainer.appendChild(createHabitCard(habit));
    });

    app.appendChild(habitsContainer);

    // Add stats footer
    const stats = document.createElement('div');
    stats.className = 'stats-footer';

    // Calculate some stats
    const totalCompleted = habits.reduce((sum, habit) => {
        return sum + (isCompletedToday(habit) ? 1 : 0);
    }, 0);

    stats.innerHTML = `
    <div>📊 ${habits.length} active ${habits.length === 1 ? 'habit' : 'habits'}</div>
    <div>✅ ${totalCompleted} completed today</div>
  `;

    app.appendChild(stats);
}

// ======================================================
// STEP 10: STYLES (CSS-in-JS for simplicity)
// ======================================================

/**
 * Add all styles to the document
 */
function addStyles(): void {
    const style = document.createElement('style');
    style.textContent = `
    /* Reset and base styles */
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 20px;
    }
    
    .container {
      max-width: 800px;
      margin: 0 auto;
      background: white;
      border-radius: 16px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.1);
      overflow: hidden;
    }
    
    /* Header */
    .app-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px;
      text-align: center;
    }
    
    .app-header h1 {
      font-size: 2.5rem;
      margin-bottom: 10px;
    }
    
    .app-header p {
      opacity: 0.9;
      font-size: 1.1rem;
    }
    
    /* Main content */
    #app {
      padding: 30px;
    }
    
    /* Form styles */
    .habit-form {
      display: flex;
      gap: 12px;
      margin-bottom: 30px;
      flex-wrap: wrap;
    }
    
    .habit-input {
      flex: 1;
      min-width: 250px;
      padding: 14px;
      border: 2px solid #e0e0e0;
      border-radius: 10px;
      font-size: 16px;
      transition: border-color 0.3s;
    }
    
    .habit-input:focus {
      outline: none;
      border-color: #667eea;
    }
    
    .habit-select {
      padding: 14px;
      border: 2px solid #e0e0e0;
      border-radius: 10px;
      font-size: 16px;
      background: white;
      cursor: pointer;
    }
    
    .submit-btn {
      padding: 14px 28px;
      background: #667eea;
      color: white;
      border: none;
      border-radius: 10px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.3s, transform 0.2s;
    }
    
    .submit-btn:hover {
      background: #5a67d8;
      transform: translateY(-2px);
    }
    
    .submit-btn:active {
      transform: translateY(0);
    }
    
    /* Date header */
    .date-header {
      font-size: 1.3rem;
      font-weight: 600;
      color: #4a5568;
      margin-bottom: 20px;
      padding-bottom: 15px;
      border-bottom: 3px solid #f0f0f0;
    }
    
    /* Habits container */
    .habits-container {
      display: grid;
      gap: 20px;
      margin-bottom: 30px;
    }
    
    /* Habit card */
    .habit-card {
      background: #f8fafc;
      border-radius: 12px;
      padding: 20px;
      border-left: 6px solid #667eea;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
      transition: transform 0.2s, box-shadow 0.2s;
    }
    
    .habit-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(0,0,0,0.1);
    }
    
    .habit-title {
      font-size: 1.3rem;
      color: #2d3748;
      margin-bottom: 8px;
      font-weight: 600;
    }
    
    .habit-frequency {
      display: inline-block;
      padding: 4px 12px;
      background: #e2e8f0;
      border-radius: 20px;
      font-size: 0.9rem;
      color: #4a5568;
      margin-bottom: 15px;
    }
    
    .habit-streak {
      font-size: 1.2rem;
      color: #ed8936;
      margin-bottom: 15px;
      padding: 10px 0;
      border-top: 1px dashed #e2e8f0;
      border-bottom: 1px dashed #e2e8f0;
    }
    
    .habit-streak strong {
      font-size: 1.4rem;
      color: #dd6b20;
    }
    
    .habit-checkbox {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 20px;
      cursor: pointer;
      font-size: 1.1rem;
      color: #4a5568;
    }
    
    .habit-checkbox input[type="checkbox"] {
      width: 20px;
      height: 20px;
      cursor: pointer;
      accent-color: #48bb78;
    }
    
    .habit-actions {
      display: flex;
      gap: 12px;
    }
    
    .habit-actions button {
      padding: 8px 20px;
      border: none;
      border-radius: 8px;
      font-size: 0.95rem;
      cursor: pointer;
      transition: all 0.2s;
      font-weight: 500;
    }
    
    .archive-btn {
      background: #edf2f7;
      color: #4a5568;
    }
    
    .archive-btn:hover {
      background: #e2e8f0;
      transform: translateY(-1px);
    }
    
    .delete-btn {
      background: #feb2b2;
      color: #c53030;
    }
    
    .delete-btn:hover {
      background: #fc8181;
      color: white;
      transform: translateY(-1px);
    }
    
    /* Empty state */
    .empty-state {
      text-align: center;
      padding: 60px 20px;
      background: #f7fafc;
      border-radius: 12px;
      color: #718096;
    }
    
    .empty-state p {
      font-size: 1.3rem;
      margin-bottom: 10px;
    }
    
    .empty-sub {
      font-size: 1rem !important;
      color: #a0aec0;
    }
    
    /* Stats footer */
    .stats-footer {
      display: flex;
      justify-content: space-between;
      padding: 20px;
      background: #f7fafc;
      border-radius: 10px;
      color: #4a5568;
      font-weight: 500;
      margin-top: 20px;
    }
    
    /* Responsive design */
    @media (max-width: 600px) {
      .app-header h1 {
        font-size: 2rem;
      }
      
      #app {
        padding: 20px;
      }
      
      .habit-form {
        flex-direction: column;
      }
      
      .habit-input, .habit-select, .submit-btn {
        width: 100%;
      }
      
      .stats-footer {
        flex-direction: column;
        gap: 10px;
        text-align: center;
      }
    }
  `;

    document.head.appendChild(style);
}

// ======================================================
// STEP 11: CREATE HEADER
// ======================================================

/**
 * Create the app header
 */
function createHeader(): HTMLElement {
    const header = document.createElement('header');
    header.className = 'app-header';
    header.innerHTML = `
    <h1>🌱 Habit Tracker</h1>
    <p>Build better habits, one day at a time</p>
  `;
    return header;
}

// ======================================================
// STEP 12: INITIALIZE APP
// ======================================================

/**
 * Initialize the app when page loads
 */
function initApp(): void {
    // Add all styles
    addStyles();

    // Get the main container (created in index.html)
    const container = document.querySelector('.container');

    if (container) {
        // Add header
        container.appendChild(createHeader());

        // Create app container if it doesn't exist
        let appContainer = document.getElementById('app');
        if (!appContainer) {
            appContainer = document.createElement('div');
            appContainer.id = 'app';
            container.appendChild(appContainer);
        }

        // Render the app
        renderApp();
    }

    // Add keyboard shortcut (Ctrl+N or Cmd+N to focus input)
    document.addEventListener('keydown', (event) => {
        if ((event.ctrlKey || event.metaKey) && event.key === 'n') {
            event.preventDefault();
            const input = document.querySelector('.habit-input') as HTMLInputElement;
            if (input) input.focus();
        }
    });
}

// ======================================================
// STEP 13: START THE APP
// ======================================================

// Wait for DOM to be ready before starting
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    // DOM is already ready
    initApp();
}