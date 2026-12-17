
const openingHours = {
  0: null, // Sunday
  1: { open: "08:00", close: "18:00" },
  2: { open: "08:00", close: "18:00" },
  3: { open: "08:00", close: "18:00" },
  4: { open: "08:00", close: "18:00" },
  5: { open: "08:00", close: "18:00" },
  6: { open: "09:00", close: "15:00" }
};

function checkOpeningStatus() {
  const now = new Date();

  const day = now.getDay();

  const currentTime =
    now.getHours() * 60 + now.getMinutes();

  const today = openingHours[day];

  const status = document.getElementById("openStatus");

  if (!today) {
    status.textContent = "Currently Closed";
    status.className = "status closed";
    return;
  }

  const [openHour, openMinute] =
    today.open.split(":").map(Number);

  const [closeHour, closeMinute] =
    today.close.split(":").map(Number);

  const openingTime = openHour * 60 + openMinute;

  const closingTime = closeHour * 60 + closeMinute;

  const isOpen =
    currentTime >= openingTime &&
    currentTime < closingTime;

  if (isOpen) {
    status.textContent = "We are currently OPEN";
    status.className = "status open";
  } else {
    status.textContent = "Currently CLOSED";
    status.className = "status closed";
  }
}

// Display opening hours
function displayOpeningHours() {
  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
  ];

  const container = document.getElementById("hoursList");

  days.forEach((day, index) => {
    const hours = openingHours[index];

    const text = hours
      ? `${hours.open} - ${hours.close}`
      : "Closed";

    const paragraph = document.createElement("p");

    paragraph.textContent = `${day}: ${text}`;

    container.appendChild(paragraph);
  });
}

// Check status every 30 seconds
checkOpeningStatus();

setInterval(checkOpeningStatus, 30000);

displayOpeningHours();

// Demo enquiry form
document.getElementById("enquiryForm")
  .addEventListener("submit", function(event) {
    event.preventDefault();

    alert("Thank you! Your enquiry form has been submitted.");

    this.reset();
  });
