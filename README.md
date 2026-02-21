# User Availability Checker - Architectural Overview

This feature demonstrates a robust approach to handling asynchronous validation and state management in a modern Angular application.

## 🏗️ Architecture & Technical Decisions

### 1. State Management: Angular Signals

I chose **Angular Signals** for managing the local component state (`CheckerState`).

- **Why?** Signals provide a more granular and efficient way to track state changes compared to traditional class properties or even some RxJS-based state management for local UI. It simplifies the template logic and ensures high performance by only re-rendering what's necessary.
- **States:** `idle`, `loading`, `available`, `taken`, and `error`.

### 2. Reactive Forms & RxJS Integration

The feature uses **Reactive Forms** for the input control, which integrates seamlessly with **RxJS**.

- **Debouncing:** I implemented `debounceTime(500)` to minimize API calls while the user is typing, ensuring a smooth experience and reduced server load.
- **Async Validation Stream:** The `valueChanges` stream is piped through:
  - `distinctUntilChanged()`: Prevents redundant checks if the user types and deletes the same character quickly.
  - `filter()`: Only starts validation once minimal criteria are met (e.g., 3 characters).
  - `switchMap()`: This is CRITICAL. It ensures that if a new validation request is triggered before the previous one completes, the old one is cancelled.
  - `catchError()`: Gracefully handles simulated network failures without breaking the main logic stream.

### 3. Backend Simulation (Service Layer)

The `UserService` mocks a backend using RxJS `delay` and `of`.

- **Latency:** A 1s delay simulates real-world network conditions.
- **Error Simulation:** A 10% chance of failure allows us to demonstrate robust error handling in the UI.

### 4. UI/UX & Premium Design

- **Visual Feedback:** Clear indicators for all states (spinning loader, checkmarks, shake animations for "taken").
- **Accessibility:** Semantic HTML and explicit labels.
- **Aesthetics:** Uses a modern Inter/Outfit font pairing, Bootstrap 5 for layout, and Animate.css for smooth transitions.

## 🚀 How to Run

1. `npm install`
2. `npm start`
3. Navigate to `http://localhost:4200`

## 🧪 Testing Considerations

- The logic is separated (Service vs Component), making it easily unit-testable.
- The use of `switchMap` and `debounceTime` should be tested using `TestScheduler` or `fakeAsync` in a real-world scenario.
