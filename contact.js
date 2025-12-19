// Load previous feedback
let feedbacks = JSON.parse(localStorage.getItem("findAFriendFeedback")) || [];

function submitFeedback() {
  const name = document.getElementById("userName").value;
  const email = document.getElementById("userEmail").value;
  const text = document.getElementById("feedback").value.trim();

  if (!text) {
    alert("Please write some feedback before sending.");
    return;
  }

  const newFeedback = {
    name: name || "Anonymous",
    email: email || "Not provided",
    text,
    date: new Date().toLocaleString()
  };

  feedbacks.push(newFeedback);
  localStorage.setItem("findAFriendFeedback", JSON.stringify(feedbacks));

  document.getElementById("confirmation").style.display = "block";
  document.getElementById("confirmation").textContent = "Thanks for your feedback!";
  
  // Clear form
  document.getElementById("userName").value = "";
  document.getElementById("userEmail").value = "";
  document.getElementById("feedback").value = "";

  renderFeedbackList();
}

// Display feedbacks
function renderFeedbackList() {
  const container = document.getElementById("feedbackList");
  if(feedbacks.length === 0){
    container.innerHTML = "No feedback yet.";
    return;
  }
  container.innerHTML = "";
  feedbacks.slice().reverse().forEach(f => {
    container.innerHTML += `
      <div class="feedback-card">
        <b>${f.name}</b> (${f.email})<br>
        <small>${f.date}</small>
        <p>${f.text}</p>
      </div>
    `;
  });
}

// Initial render
renderFeedbackList();
