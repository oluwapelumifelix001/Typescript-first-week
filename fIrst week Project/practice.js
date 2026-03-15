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
var STORAGE_KEY = 'habit-tracker-data';
var DEFAULT_HABITS = [
    {
        id: crypto.randomUUID(),
        name: 'Meditate',
        frequency: 'daily',
        completedDates: [],
        createdAt: new Date().toISOString(),
        archived: false
    }
];
var loadHabits = function () {
    var data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : DEFAULT_HABITS;
};
var saveHabits = function (habits) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
    console.log('Save succesfully');
};
var addHabits = function (name, frequency) {
    var habits = loadHabits();
    var newHabit = {
        id: crypto.randomUUID(),
        name: name.trim(),
        frequency: frequency,
        completedDates: [],
        createdAt: new Date().toISOString(),
        archived: false
    };
    habits.push(newHabit);
    saveHabits(habits);
    renderHabits();
};
var deleteHabits = function (id) {
    var habits = loadHabits();
    habits = habits.filter(function (h) { return h.id !== id; });
    saveHabits(habits);
    renderHabits();
};
var getAllHabits = function () {
    return loadHabits();
};
var appContainer = document.getElementById('app');
var freqSelect = document.getElementById('freqSelect');
var habitName = document.getElementById('habitName');
var addButton = document.getElementById('addButton');
var renderHabits = function () {
    var habits = loadHabits();
    appContainer.innerHTML = '';
    habits.forEach(function (habit) {
        var habitItem = document.createElement('div');
        // Add a 'completed' class if archived is true
        habitItem.className = "habit-item ".concat(habit.archived ? 'done' : '');
        habitItem.innerHTML = "\n            <span style=\"text-decoration: ".concat(habit.archived ? 'line-through' : 'none', "\">\n                ").concat(habit.name, " (").concat(habit.frequency, ")\n            </span>\n            <div class=\"actions\">\n                <button class=\"toggle-btn\" data-id=\"").concat(habit.id, "\">\n                    ").concat(habit.archived ? 'Undo' : 'Complete', "\n                </button>\n                <button class=\"delete-btn\" data-id=\"").concat(habit.id, "\">Delete</button>\n            </div>\n        ");
        appContainer.appendChild(habitItem);
    });
    attachDeleteListeners();
    attachToggleListeners(); // New listener for updates
};
var toggleHabit = function (id) {
    var habits = loadHabits();
    // Map through habits: if ID matches, update it; otherwise, keep it as is
    var updatedHabits = habits.map(function (h) {
        if (h.id === id) {
            // We flip the 'archived' status as an example of an update
            console.log("MATCH FOUND!", h.name);
            return __assign(__assign({}, h), { archived: !h.archived });
        }
        return h;
    });
    saveHabits(updatedHabits);
    renderHabits(); // Redraw the UI to show the change
};
var attachDeleteListeners = function () {
    var deleteButtons = document.querySelectorAll('.delete-btn');
    deleteButtons.forEach(function (btn) {
        // Casting to HTMLElement to access .onclick
        btn.onclick = function (e) {
            var button = e.currentTarget;
            var id = button.getAttribute('data-id');
            if (id)
                deleteHabits(id);
        };
    });
};
var attachToggleListeners = function () {
    var toggleButtons = document.querySelectorAll('.toggle-btn');
    toggleButtons.forEach(function (btn) {
        btn.onclick = function (e) {
            var button = e.currentTarget;
            var id = button.getAttribute('data-id');
            console.log("Button Clicked! ID is:", id); // Check your console!
            if (id)
                toggleHabit(id);
        };
    });
};
addButton.addEventListener('click', function () {
    addHabits(habitName.value, freqSelect.value);
    habitName.value = ''; // Clear input after adding
});
// Run this once at the start to show existing data
renderHabits();
