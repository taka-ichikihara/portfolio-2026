import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPosts, Post } from '../lib/content';

const Blog: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setPosts(await getPosts());
    } catch (error) {
      console.error('Erro ao buscar posts:', error);
      setError('Ocorreu um erro desconhecido ao carregar posts.');
    } finally {
      setLoading(false);
    }
  };

  const truncateDescription = (description: string, maxLength: number) => {
    if (description.length <= maxLength) {
      return description;
    }
    return description.substring(0, maxLength) + '...';
  };

  if (loading) {
    return <div className="bg-black text-white min-h-screen pt-32 text-center text-gray-400">Carregando posts...</div>;
  }

  if (error) {
    return <div className="bg-black min-h-screen pt-32 text-center text-red-500">{error}</div>;
  }

  return (
    <div className="bg-black text-white min-h-screen mt-16 pt-6">
      <div className="container max-w-3xl mt-5 mx-auto text-left mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-center mb-4">Blog de Tecnologia</h1>
        {posts.length === 0 && (
          <p className="text-center text-gray-400 mt-10">Nenhum post publicado ainda. Em breve, novos conteúdos por aqui.</p>
        )}
        <div className="grid grid-cols-1 gap-4">
          {posts.map((post) => (
            <div key={post.id} className="bg-gray-900 rounded-lg shadow-md p-4">
              <Link to={`/post/${post.slug || post.id}`}><h3 className="text-lg font-bold mb-1 text-white">{post.title}</h3></Link>
              {post.image_url && (
                <img src={post.image_url} alt={post.title} className="mb-2" style={{ maxWidth: '100%', height: 'auto' }} />
              )}
              <p className="text-gray-300 text-sm mb-2">
                <div dangerouslySetInnerHTML={{ __html: truncateDescription(post.description, 100) }} />
              </p>
              <Link to={`/post/${post.slug || post.id}`} className="bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-4 rounded">Leia mais...</Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Blog;
