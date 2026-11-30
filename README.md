# Event Guest List Manager

A simple beginner-friendly web development project to manage multiple event guest lists.

## How to run
1. Extract the ZIP file.
2. Open the `Event_Guest_List_Manager` folder.
3. Double-click `index.html` to open it in Chrome or Edge.
4. Use **New event** to create an event.
5. Use the dropdown to switch between events.
6. Use **Rename event** or **Delete event** to manage events.
7. Add guests, change RSVP status, search, filter and delete guests.
8. Click **Get meal idea** while connected to the internet to test the meal API.

No installation or backend is required. Events and guest lists are stored in browser LocalStorage.

## Requirements covered
- **Object:** Each guest has `id`, `guestName`, `members`, `foodPref`, and `confirmed`. Each event has `id`, `name`, and `guests`.
- **Array:** `events` stores event objects. Each event has its own `guests` array.
- **Function:** `confirmGuest(id)` changes a guest's RSVP status.
- **DOM:** JavaScript displays event names, guest data and summary cards in the page.
- **Event click:** Buttons respond to click events.
- **API meal data:** Fetches a random meal from TheMealDB.
- **LocalStorage:** Saves all events and guest lists in the browser.
- **Data fetching:** Uses `fetch()`, `async/await`, and JSON response handling.

## CRUD logic
- **Create:** Add a guest after validating the name and checking that members count is greater than 0. New events can also be created.
- **Read:** Display guests for the selected event. `reduce()` calculates total confirmed members.
- **Update:** Confirm/Pending toggles the guest's RSVP status. Rename event changes the selected event name.
- **Delete:** Delete removes a guest or an entire event. At least one event is kept.

## Short project explanation for viva
"My project is an Event Guest List Manager. It helps an organiser manage guest lists for multiple events, such as weddings and parties. Each event is an object with its own name and guest array. I can create, rename, delete and switch between events. Each guest is also an object containing their name, member count, food preference and RSVP status. I use JavaScript DOM manipulation to display the guest list and LocalStorage to save all events in the browser. The confirm button updates RSVP status, search and filter help find guests, and reduce() calculates the total confirmed members. I also use the Fetch API to get a random meal suggestion from TheMealDB."

## Colour palette
- Cream: `#efe6d5`
- Muted teal: `#9dbeb7`
- Bright red: `#e73213`

## Important note
The meal suggestion needs an internet connection. Guest lists are saved locally in the same browser and device.
