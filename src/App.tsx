import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ProjectDetails from './ProjectDetails';
import Navbar from './components/Navbar';
import Servicos from './pages/Servicos';
import Contato from './pages/Contato';
import Cases from './pages/Cases.tsx';
import Sobre from './pages/Sobre';
import Footer from './components/Footer';
import Login from './components/Login'; // Importando o componente Login
import Admin from './components/Admin';
import AddCase from './components/AddCase';
import EditCase from './pages/EditCase';
import AddPost from './components/AddPost'; // Importando AddPost
import EditPost from './pages/EditPost'; // Importando EditPost
import PrivateRoute from './components/PrivateRoute';
import Home from './pages/Home';
import PostDetails from './pages/PostDetails'; // Importando PostDetails
import Blog from './pages/Blog'; // Importando Blog


function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cases/:liveUrlSlug" element={<ProjectDetails />} /> {/* Alterado para usar liveUrlSlug */}
        <Route path="/servicos" element={<Servicos />} />
        <Route path="/contato" element={<Contato />} />
        <Route path="/cases" element={<Cases />} />
        <Route path="/sobre" element={<Sobre />} />
        <Route path="/login" element={<Login />} />
        <Route path="/blog" element={<Blog />} /> {/* Nova rota para o Blog */}
        <Route path="/post/:slug" element={<PostDetails />} /> {/* Nova rota para detalhes do Post */}
        <Route path="/admin" element={<PrivateRoute><Admin /></PrivateRoute>}>
          <Route path="add" element={<PrivateRoute><AddCase /></PrivateRoute>} /> {/* Rota para adicionar Case */}
          <Route path="edit/:id" element={<PrivateRoute><EditCase /></PrivateRoute>} />
          <Route path="add-post" element={<PrivateRoute><AddPost /></PrivateRoute>} />
          <Route path="edit-post/:id" element={<PrivateRoute><EditPost /></PrivateRoute>} />
        </Route>
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

export default App;
