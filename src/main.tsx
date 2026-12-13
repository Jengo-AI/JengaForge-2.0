import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { ErrorBoundary } from "./components/ErrorBoundary.tsx";
import { isProductionRelease } from "./lib/firebase";
import { FirebaseProvider, useFirebaseAuth } from "./contexts/FirebaseContext.tsx";
import "./index.css";

function AccountBoundApp() {
  const { user } = useFirebaseAuth();
  // Never display the previous account's in-memory workspace while a new subscription loads.
  return <App key={isProductionRelease ? (user ? `user:${user.uid}` : "guest") : "preview"} />;
}

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <FirebaseProvider>
      <AccountBoundApp />
    </FirebaseProvider>
  </ErrorBoundary>
);
