<script type="module">
  // Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
  import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-analytics.js";
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  // For Firebase JS SDK v7.20.0 and later, measurementId is optional
  const firebaseConfig = {
    apiKey: "AIzaSyBPPPBOe-m1WJTdoRFFvPc4L31XE2Zac6M",
    authDomain: "campusnetwork-7090.firebaseapp.com",
    databaseURL: "https://campusnetwork-7090-default-rtdb.firebaseio.com",
    projectId: "campusnetwork-7090",
    storageBucket: "campusnetwork-7090.firebasestorage.app",
    messagingSenderId: "690541891064",
    appId: "1:690541891064:web:929fb6f2ed0d4ef9fc9a0d",
    measurementId: "G-PPDPVP37PV"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const analytics = getAnalytics(app);
</script>