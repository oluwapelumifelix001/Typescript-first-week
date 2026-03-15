interface Habit {
    id: string,
    name: string,
    frequency: 'daily' | 'weekly',
    completedDates: string[];
    createdAt: string;
    archived: boolean,
}

interface HabitStreak extends Habit {
    streak: string;
}
const STORAGE_KEY = 'habit-tracker-data';

const DEFAULT_HABITS: Habit[] = [
    {
        id: crypto.randomUUID(),
        name: 'Meditate',
        frequency: 'daily',
        completedDates: [],
        createdAt: new Date().toISOString(),
        archived: false
    }
];



const loadHabits = (): Habit[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : DEFAULT_HABITS;
}
const saveHabits = (habits: Habit[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits))
    console.log('Save succesfully')
};


const addHabits = (name: string, frequency: 'daily' | 'weekly'): void => {

    const habits = loadHabits();
    const newHabit: Habit = {
        id:crypto.randomUUID(),
        name: name.trim(),
        frequency,
        completedDates: [],
        createdAt: new Date().toISOString(),
        archived: false
    };

    habits.push(newHabit);
    saveHabits(habits);
    renderHabits();
}

const deleteHabits = (id:string) :void => {
    let habits = loadHabits();
    habits = habits.filter(h => h.id !== id);
    saveHabits(habits);
    renderHabits();
}



const getAllHabits = () => {
    return loadHabits();
}

const appContainer = document.getElementById('app') as HTMLDivElement;
const freqSelect = document.getElementById('freqSelect') as HTMLSelectElement
const habitName = document.getElementById('habitName') as HTMLInputElement
const addButton = document.getElementById('addButton') as HTMLButtonElement




const renderHabits = (): void => {
    const habits = loadHabits(); 
    appContainer.innerHTML = '';

    habits.forEach((habit) => {
        const habitItem = document.createElement('div');
        // Add a 'completed' class if archived is true
        habitItem.className = `habit-item ${habit.archived ? 'done' : ''}`;
        
        habitItem.innerHTML = `
            <span style="text-decoration: ${habit.archived ? 'line-through' : 'none'}">
                ${habit.name} (${habit.frequency})
            </span>
            <div class="actions">
                <button class="toggle-btn" data-id="${habit.id}">
                    ${habit.archived ? 'Undo' : 'Complete'}
                </button>
                <button class="delete-btn" data-id="${habit.id}">Delete</button>
            </div>
        `;
        appContainer.appendChild(habitItem);
    });

    attachDeleteListeners();
    attachToggleListeners(); // New listener for updates
};




const toggleHabit = (id: string): void => {
    let habits = loadHabits();
    
    // Map through habits: if ID matches, update it; otherwise, keep it as is
    const updatedHabits = habits.map(h => {
        if (h.id === id) {
            // We flip the 'archived' status as an example of an update
            console.log("MATCH FOUND!", h.name);
            return { ...h, archived: !h.archived };
        }
        return h;
    });

    saveHabits(updatedHabits);
    renderHabits(); // Redraw the UI to show the change
};

const attachDeleteListeners = () => {
    const deleteButtons = document.querySelectorAll('.delete-btn');
    deleteButtons.forEach((btn) => {
        // Casting to HTMLElement to access .onclick
        (btn as HTMLElement).onclick = (e) => {
            const button = e.currentTarget as HTMLButtonElement;
            const id = button.getAttribute('data-id');
            if (id) deleteHabits(id);
        };
    });
};

const attachToggleListeners = () => {
    const toggleButtons = document.querySelectorAll('.toggle-btn');
    toggleButtons.forEach((btn) => {
        (btn as HTMLElement).onclick = (e) => {
            const button = e.currentTarget as HTMLButtonElement;
            const id = button.getAttribute('data-id');
            console.log("Button Clicked! ID is:", id); // Check your console!
            if (id) toggleHabit(id);
        };
    });
};
addButton.addEventListener('click', () => {
    addHabits(habitName.value, freqSelect.value as 'daily' | 'weekly');
    habitName.value = ''; // Clear input after adding
});

// Run this once at the start to show existing data
renderHabits();









