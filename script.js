
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider,
  signInWithRedirect,
  getRedirectResult,
  onAuthStateChanged,
  signOut,
  browserLocalPersistence,
  setPersistence
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBPPPBOe-m1WJTdoRFFvPc4L31XE2Zac6M",
  authDomain: "campusnetwork-7090.firebaseapp.com",
  projectId: "campusnetwork-7090",
  storageBucket: "campusnetwork-7090.firebasestorage.app",
  messagingSenderId: "690541891064",
  appId: "1:690541891064:web:929fb6f2ed0d4ef9fc9a0d"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// HTML elements
const form = document.getElementById("faultForm");
const reportList = document.getElementById("reportList");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const userStatus = document.getElementById("userStatus");

// Check that required HTML elements exist
if (!form || !reportList || !loginBtn || !logoutBtn || !userStatus) {
  throw new Error("A required HTML element is missing. Check your HTML IDs.");
}

// Enable persistent login
const persistenceReady = setPersistence(auth, browserLocalPersistence);

// Google login
loginBtn.addEventListener("click", async () => {
  try {
    userStatus.textContent = "Connecting to Google...";
    await persistenceReady;
    await signInWithRedirect(auth, provider);
  } catch (error) {
    userStatus.textContent = "Login failed";
    alert(error.code + ": " + error.message);
  }
});

// Logout
logoutBtn.addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (error) {
    alert(error.message);
  }
});

// Recover Google redirect result
getRedirectResult(auth).catch(error => {
  alert("Google login error: " + error.code);
});

// Load reports from Firestore
async function loadReports() {
  try {
    const snapshot = await getDocs(
      query(collection(db, "networkReports"), orderBy("createdAt", "desc"))
    );

    reportList.innerHTML = "";

    let total = 0;
    let pending = 0;
    let resolved = 0;

    snapshot.forEach(item => {
      const report = item.data();
      total++;

      if (report.status === "Resolved") resolved++;
      else pending++;

      const div = document.createElement("div");
      div.className = "report-item";

      const heading = document.createElement("h3");
      heading.textContent = report.problem || "Network problem";

      const details = document.createElement("p");
      details.textContent =
        `${report.name} | ${report.location} | ${report.description}`;

      const status = document.createElement("p");
      status.textContent = `Status: ${report.status}`;

      div.append(heading, details, status);

      if (report.status !== "Resolved") {
        const button = document.createElement("button");
        button.textContent = "Mark as Resolved";

        button.onclick = async () => {
          try {
            await updateDoc(doc(db, "networkReports", item.id), {
              status: "Resolved"
            });
            await loadReports();
          } catch (error) {
            alert("Update failed: " + error.message);
          }
        };

        div.appendChild(button);
      }

      reportList.appendChild(div);
    });

    document.getElementById("totalReports").textContent = total;
    document.getElementById("pendingReports").textContent = pending;
    document.getElementById("resolvedReports").textContent = resolved;

    if (total === 0) {
      reportList.textContent = "No reports submitted yet.";
    }

  } catch (error) {
    console.error("Error loading reports:", error);
    reportList.textContent = "Could not load reports. Check Firebase.";
  }
}

// Monitor login status
persistenceReady.then(() => {
  onAuthStateChanged(auth, user => {
    if (user) {
      userStatus.textContent = "Signed in: " + user.email;
      loginBtn.style.display = "none";
      logoutBtn.style.display = "inline-block";
      loadReports();
    } else {
      userStatus.textContent = "Not signed in";
      loginBtn.style.display = "inline-block";
      logoutBtn.style.display = "none";
      reportList.textContent = "Please sign in to view reports.";
    }
  });
}).catch(error => {
  alert("Firebase setup error: " + error.message);
});

// Submit a network report
form.addEventListener("submit", async event => {
  event.preventDefault();

  if (!auth.currentUser) {
    alert("Please sign in with Google before submitting a report.");
    return;
  }

  const name = document.getElementById("studentName").value.trim();
  const location = document.getElementById("location").value;
  const problem = document.getElementById("problem").value;
  const description = document.getElementById("description").value.trim();

  try {
    await addDoc(collection(db, "networkReports"), {
      name,
      location,
      problem,
      description,
      status: "Pending",
      createdAt: new Date()
    });

    alert("Report submitted successfully!");
    form.reset();
    await loadReports();

  } catch (error) {
    console.error("Error submitting report:", error);
    alert("Report could not be saved: " + error.message);
  }
});
