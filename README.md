# Sidebar Todo List Chrome Extension

A beautiful hierarchical todo list Chrome extension with nested tasks and drag-and-drop functionality.

## Features

- ✨ Clean, gradient-based UI with light colors
- 📋 Unlimited nested subtasks (tasks → subtasks → sub-subtasks, etc.)
- 🎯 Drag and drop to reorder tasks at the same level
- ✓ Mark tasks as complete
- 💾 Automatic save to Chrome storage
- 🎨 Smooth animations and hover effects

## Installation

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in the top right)
3. Click "Load unpacked"
4. Select this folder (`sidebarTodoList`)
5. Click on the extension icon in your toolbar to open the sidebar

## Usage

### Adding Tasks
- Type in the top input field and press Enter or click the + button
- Each task can have unlimited subtasks

### Adding Subtasks
- Click the "+ Sub" button on any task
- Enter subtask text and press Enter or click "Add"
- Subtasks can have their own subtasks!

### Reordering Tasks
- Drag tasks by the ⋮⋮ handle
- Drop them at the desired position
- You can only reorder tasks within the same level

### Completing Tasks
- Click the checkbox next to any task
- Completed tasks show with strikethrough text

### Deleting Tasks
- Click the × button to delete a task
- This also deletes all its subtasks

### Showing/Hiding Subtasks
- Click "▼ Hide" or "▶ Show" to toggle subtask visibility

## Notes

**Icons:** The extension requires icon files (icon16.png, icon48.png, icon128.png). You can:
- Create your own icons
- Use any icon generator online
- Or temporarily comment out the "icons" section in manifest.json

## File Structure

```
sidebarTodoList/
├── manifest.json       # Extension configuration
├── background.js       # Background service worker
├── sidebar.html        # Main UI structure
├── styles.css          # Styling with gradients
├── script.js           # Task management logic
└── README.md          # This file
```

## Color Scheme

The extension uses soft, pastel gradients:
- Purple to pink gradients (#667eea → #764ba2)
- Peach gradients (#ffecd2 → #fcb69f)
- Cyan to pink (#a8edea → #fed6e3)
- Light blue tones (#a8edea → #89f7fe)

Enjoy organizing your tasks! ✨
