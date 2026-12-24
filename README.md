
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
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyBPPPBOe-m1WJTdoRFFvPc4L31XE2Zac6M",
  authDomain: "campusnetwork-7090.firebaseapp.com",
  projectId: "campusnetwork-7090",
  storageBucket: "campusnetwork-7090.firebasestorage.app",
  messagingSenderId: "690541891064",
  appId: "1:690541891064:web:929fb6f2ed0d4ef9fc9a0d"
};

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// HTML ELEMENTS
const form = document.getElementById("faultForm");
const reportList = document.getElementById("reportList");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const userStatus = document.getElementById("userStatus");

const totalReports = document.getElementById("totalReports");
const pendingReports = document.getElementById("pendingReports");
const resolvedReports = document.getElementById("resolvedReports");

// CHECK HTML ELEMENTS
if (
  !form || !reportList || !loginBtn ||
  !logoutBtn || !userStatus ||
  !totalReports || !pendingReports || !resolvedReports
) {
  throw new Error("Check your HTML element IDs.");
}

// AUTHENTICATION PERSISTENCE
const persistenceReady = setPersistence(
  auth,
  browserLocalPersistence
);

// GOOGLE SIGN-IN
loginBtn.addEventListener("click", async () => {
  try {
    userStatus.textContent = "Connecting to Google...";

    await persistenceReady;
    await signInWithRedirect(auth, provider);

  } catch (error) {
    userStatus.textContent = "Login failed";
    alert("Login error: " + error.code + "\n" + error.message);
  }
});

// GOOGLE SIGN-OUT
logoutBtn.addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (error) {
    alert("Sign-out error: " + error.message);
  }
});

// RESTORE GOOGLE REDIRECT RESULT
getRedirectResult(auth).catch(error => {
  alert("Google redirect error: " + error.code);
});

// LOAD NETWORK REPORTS
async function loadReports() {
  try {
    const reportsQuery = query(
      collection(db, "networkReports"),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(reportsQuery);

    reportList.innerHTML = "";

    let total = 0;
    let pending = 0;
    let resolved = 0;

    snapshot.forEach(item => {
      const report = item.data();

      total++;

      if (report.status === "Resolved") {
        resolved++;
      } else {
        pending++;
      }

      const div = document.createElement("div");
      div.className = "report-item";

      const heading = document.createElement("h3");
      heading.textContent = report.problem || "Network problem";

      const details = document.createElement("p");
      details.textContent =
        `${report.name} | ${report.location} | ${report.description}`;

      const status = document.createElement("p");
      status.textContent = "Status: " + report.status;

      div.append(heading, details, status);

      if (report.status !== "Resolved") {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Mark as Resolved";

        button.addEventListener("click", async () => {
          try {
            await updateDoc(
              doc(db, "networkReports", item.id),
              { status: "Resolved" }
            );

            await loadReports();

          } catch (error) {
            alert("Update failed: " + error.message);
          }
        });

        div.appendChild(button);
      }

      reportList.appendChild(div);
    });

    totalReports.textContent = total;
    pendingReports.textContent = pending;
    resolvedReports.textContent = resolved;

    if (total === 0) {
      reportList.textContent = "No reports submitted yet.";
    }

  } catch (error) {
    console.error("Report loading error:", error);
    reportList.textContent =
      "Could not load reports: " + error.message;
  }
}

// GOOGLE AUTHENTICATION STATUS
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

      reportList.textContent =
        "Please sign in to view reports.";

      totalReports.textContent = "0";
      pendingReports.textContent = "0";
      resolvedReports.textContent = "0";
    }

  });

}).catch(error => {
  userStatus.textContent = "Firebase setup failed";
  alert("Firebase error: " + error.message);
});

// SUBMIT NETWORK FAULT REPORT
form.addEventListener("submit", async event => {

  event.preventDefault();

  if (!auth.currentUser) {
    alert("Please sign in with Google before submitting.");
    return;
  }

  const name =
    document.getElementById("studentName").value.trim();

  const location =
    document.getElementById("location").value;

  const problem =
    document.getElementById("problem").value;

  const description =
    document.getElementById("description").value.trim();

  if (!name || !location || !problem || !description) {
    alert("Please complete all fields.");
    return;
  }

  try {
    await addDoc(collection(db, "networkReports"), {

      name: name,
      location: location,
      problem: problem,
      description: description,
      status: "Pending",
      createdAt: serverTimestamp(),
      submittedBy: auth.currentUser.uid

    });

    alert("Network report submitted successfully!");

    form.reset();

    await loadReports();

  } catch (error) {
    console.error("Submission error:", error);

    alert(
      "Report submission failed: " +
      error.code + "\n" + error.message
    );
  }

});

