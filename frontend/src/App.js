import { SearchProvider } from './context/SearchContext';
import BookSearchMain from './components/BookSearchMain';
import './App.css';

const App = () => (
  <SearchProvider>
    <BookSearchMain />
  </SearchProvider>
);

export default App;
