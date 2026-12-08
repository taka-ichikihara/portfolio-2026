import { useEffect, useState } from 'react';
import { ArrowLeft, Heart, Smile } from 'lucide-react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import { Case as Project, getCase } from './lib/content';

// Static site: a like is remembered per browser; the base count comes from cases.json.
const likeKey = (id: string) => `portfolio:liked:${id}`;
const readLiked = (id: string) => {
  try {
    return localStorage.getItem(likeKey(id)) === '1';
  } catch {
    return false;
  }
};
const writeLiked = (id: string, liked: boolean) => {
  try {
    if (liked) localStorage.setItem(likeKey(id), '1');
    else localStorage.removeItem(likeKey(id));
  } catch {
    // localStorage unavailable (private mode); like just won't persist.
  }
};

const urlRegex = /(https?:\/\/[^\s]+|www\.[^\s]+)/g;

const convertUrlsToLinks = (text: string): string => {
  return text.replace(urlRegex, (url) => {
    let fullUrl = url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      fullUrl = `https://${url}`; // Adiciona https:// se não houver protocolo
    }
    return `<a href="${fullUrl}" target="_blank" rel="noopener noreferrer" class="text-lime-400">${url}</a>`;
  });
};

export default function ProjectDetails() {
  const { liveUrlSlug } = useParams<{ liveUrlSlug: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [videoLoading, setVideoLoading] = useState(true);

  const likesCount = (project?.likesCount ?? 0) + (isLiked ? 1 : 0);

  useEffect(() => {
    const fetchProject = async () => {
      if (!liveUrlSlug) {
        setError("Slug ou ID do projeto não fornecido.");
        setLoading(false);
        return;
      }

      try {
        const projectData = await getCase(liveUrlSlug);
        if (projectData) {
          setProject(projectData);
          setIsLiked(readLiked(projectData.id));
        } else {
          setError("Projeto não encontrado.");
        }
      } catch (err) {
        console.error('Erro ao buscar o projeto:', err);
        setError("Erro ao carregar o projeto.");
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [liveUrlSlug]);

  useEffect(() => {
    window.scrollTo(0, 0); // Rola para o topo da página
  }, [project]); // Rola para o topo sempre que o projeto carregar ou mudar

  if (loading) {
    return <div className="min-h-screen bg-black text-white flex justify-center items-center">Carregando...</div>;
  }

  if (error) {
    return <div className="min-h-screen bg-black text-white flex justify-center items-center">Erro: {error}</div>;
  }

  if (!project) {
    return <Navigate to="/" replace />;
  }

  const descriptionWithLinks = project.description ? convertUrlsToLinks(project.description) : '';

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-16"> {/* Adicionado padding top para não ficar atrás do Navbar */}
      {/* Hero Section */}
      <div className="relative h-[70vh]">
        <img
          src={project.image}
          alt={project.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 to-black/30" />
      </div>

      {/* Project Info */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex justify-between items-start">
          {/* Novo grupo para botão voltar + título/categoria */}
          <div className="flex items-center">
            {/* Botão Voltar Movido e Estilizado */}
            <button
              onClick={() => navigate(-1)}
              className="p-2 bg-red-600 rounded-full hover:bg-zinc-700 transition-colors mr-10"
            >
              <ArrowLeft size={24} />
            </button> 
            <div>
              <h1 className="text-4xl font-bold mb-2">{project.title}</h1>
              <p className="text-xl text-gray-400 mb-6">{project.category}</p>
            </div>
          </div>
          {/* Botão Curtir e Contagem */}
          <div className="flex flex-col items-center"> {/* Container para botão e texto */}
            <button
              onClick={() => {
                const newIsLiked = !isLiked;
                setIsLiked(newIsLiked);
                writeLiked(project.id, newIsLiked);
              }}
              className={`p-3 rounded-full transition-colors ${
                isLiked ? 'bg-red-600 text-white' : 'bg-zinc-800 hover:bg-zinc-700'
              }`}
            >
              <Heart size={24} fill={isLiked ? 'white' : 'none'} />
            </button>
            <p className="text-sm text-gray-400 mt-2">{likesCount} pessoas curtiram</p> {/* Exibição da contagem */}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-12">
          <div className="md:col-span-2">
            <h2 className="text-2xl font-bold mb-4">Sobre o Projeto</h2>
            <p className="text-gray-300 leading-relaxed mb-8" dangerouslySetInnerHTML={{ __html: descriptionWithLinks }}></p>
          </div>
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-semibold mb-2">Cliente</h3>
              <p className="text-gray-300">{project.client}</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Cargo</h3>
              <p className="text-gray-300">{project.role}</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Ano</h3>
              <p className="text-gray-300">{project.year}</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Tecnologias</h3>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-red-600 rounded-full text-sm"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Project Video */}
        {/* Project Video */}
        {project.video && (
          <div className="mt-16 rounded-lg overflow-hidden relative"> {/* Adicionado relative para posicionar o loader */}
            {videoLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-75 z-10">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
              </div>
            )}
            <video
              controls
              autoPlay
              muted
              className="w-full"
              onWaiting={() => setVideoLoading(true)}
              onPlaying={() => setVideoLoading(false)}
              onLoadedData={() => setVideoLoading(false)} // Adicionado para casos onde o vídeo carrega rápido
            >
              <source src={project.video} type="video/mp4" />
              Seu navegador não suporta a tag de vídeo.
            </video>
          </div>
        )}

        {/* Project Images */}
        <div className="mt-16 space-y-8">
          {project.detailImages.map((image, index) => (
            <div key={index} className="rounded-lg overflow-hidden">
              <img
                src={image}
                alt={`${project.title} detail ${index + 1}`}
                className="w-full"
              />
            </div>
          ))}
        </div>
        {/* Botão Voltar (abaixo das imagens) */}
        <div className="mt-12 flex justify-center">
          <button
            onClick={() => navigate(-1)}
            className="p-2 bg-red-600 rounded-full hover:bg-zinc-700 transition-colors"
          >
            <Smile size={24} />
          </button>
        </div>
      </div>
    </div>
  );
}
