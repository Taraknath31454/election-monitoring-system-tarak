import { ThemeProvider } from "./context/ThemeContext";
import LanguageModal from "./components/LanguageModal";
import AppRoutes from "./routes/AppRoutes";

function App() {
  return (
    <ThemeProvider>
      <LanguageModal />
      <AppRoutes />
    </ThemeProvider>
  );
}

export default App;
