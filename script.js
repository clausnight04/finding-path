// 3D Ring Animation
const ring = document.querySelector(".ring");
let mouseX = 0, mouseY = 0, currentX = 0, currentY = 0, autoRotate = 0;

document.addEventListener("mousemove", (e) => {
  mouseX = (window.innerWidth / 2 - e.clientX) / 25;
  mouseY = (window.innerHeight / 2 - e.clientY) / 25;
});

function animate() {
  currentX += (mouseX - currentX) * 0.05;
  currentY += (mouseY - currentY) * 0.05;
  autoRotate += 0.3;
  ring.style.transform = `rotateX(${currentY}deg) rotateY(${currentX + autoRotate}deg)`;
  requestAnimationFrame(animate);
}
animate();

// Scroll to Explore
function scrollToExplore() {
  document.querySelector("#explore").scrollIntoView({ behavior: "smooth" });
}

// Enter Screen
const enterBtn = document.getElementById("enter-btn");
const enterScreen = document.getElementById("enter-screen");
const music = document.getElementById("bg-music");
music.volume = 0.25;

enterBtn.addEventListener("click", () => {
  music.play();
  enterScreen.classList.add("fade-out");
  setTimeout(() => {
    enterScreen.style.display = "none";
  }, 1800);
});

// ======= FIREBASE CONFIG =======
const firebaseConfig = {
  apiKey: "AIzaSyAh0WZBnckOhyyjiGrlfvAmJy1vNosQnVk",
  authDomain: "finding-path-comments.firebaseapp.com",
  databaseURL: "https://finding-path-comments-default-rtdb.firebaseio.com/",
  projectId: "finding-path-comments",
  storageBucket: "finding-path-comments.appspot.com",
  messagingSenderId: "483184255312",
  appId: "1:483184255312:web:8bf6fb751d14fb0a518c55"
};

firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// ======= DOM ELEMENTS =======
const nameInput = document.getElementById('comment-name');
const commentInput = document.getElementById('comment-input');
const submitBtn = document.getElementById('submit-comment');
const commentList = document.getElementById('comment-list');

// ======= POST COMMENT =======
submitBtn.addEventListener('click', () => {
  const name = nameInput.value.trim();
  const text = commentInput.value.trim();
  if (!name || !text) return;

  const newCommentRef = database.ref('comments').push();
  newCommentRef.set({
    name: name,
    text: text,
    timestamp: Date.now()
  });

  nameInput.value = '';
  commentInput.value = '';
});

// Enter key to submit (Shift+Enter for newline)
commentInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    submitBtn.click();
  }
});

// ====== DISPLAY COMMENTS ======
database.ref('comments').on('child_added', snapshot => {
  const comment = snapshot.val();
  const key = snapshot.key;

  const div = document.createElement('div');
  div.classList.add('comment');
  div.innerHTML = `
    <span class="comment-name">${comment.name}</span>
    <p>${comment.text}</p>
    <button class="delete-btn" onclick="deleteComment('${key}')">
      <i class="fa-solid fa-trash"></i>
    </button>
  `;

  // Delete button hidden by default
  div.querySelector('.delete-btn').style.display = 'none';

  commentList.prepend(div);
});

// ====== ADMIN LOGIC ======
let adminId = "admin12345"; // <-- set your unique admin ID
let isAdmin = false;

const adminBtn = document.getElementById("admin-btn");
const adminModal = document.getElementById("admin-modal");
const adminInput = document.getElementById("admin-id-input");
const adminSubmit = document.getElementById("admin-id-submit");

// Show modal when Admin button clicked
adminBtn.addEventListener("click", () => {
  adminModal.style.display = "flex";
});

// Check ID on submit
adminSubmit.addEventListener("click", () => {
  if(adminInput.value === adminId){
    isAdmin = true;
    alert("✅ Admin access granted!");
    adminModal.style.display = "none";

    // Show delete buttons
    document.querySelectorAll(".delete-btn").forEach(btn => btn.style.display = 'flex');

  } else {
    alert("❌ Wrong Admin ID!");
  }
});

// Optional: close modal when clicking outside content
adminModal.addEventListener("click", (e) => {
  if(e.target === adminModal){
    adminModal.style.display = "none";
  }
});

// ====== DELETE COMMENT (ADMIN ONLY) ======
function deleteComment(key){
  if(isAdmin && confirm("Are you sure you want to delete this comment?")){
    database.ref('comments/' + key).remove();
  } else if(!isAdmin){
    alert("⚠️ Only admin can delete comments!");
  }
}