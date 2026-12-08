import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deletePost, getPosts, Post } from '../lib/content';

const PostList: React.FC = () => {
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

  const handleDeletePost = async (id: string) => {
    if (!confirm('Excluir este post?')) return;
    try {
      await deletePost(id);
      fetchPosts();
    } catch (error: unknown) {
      console.error('Erro ao excluir o post:', error);
      if (error instanceof Error) {
        alert(error.message);
      } else {
        alert('Ocorreu um erro desconhecido ao excluir o post.');
      }
    }
  };

  if (loading) {
    return <div>Carregando posts...</div>;
  }

  if (error) {
    return <div className="text-red-500">{error}</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h2>Lista de Posts</h2>
      <div className="grid grid-cols-1 gap-4">
        {posts.map((post) => (
          <div key={post.id} className="bg-white rounded-lg shadow-md p-4">
            <Link to={`/post/${post.slug || post.id}`}><h3 className="text-lg font-semibold mb-1">{post.title}</h3></Link>
            <p className="text-gray-600 text-sm mb-2" dangerouslySetInnerHTML={{ __html: post.description }}></p>
            {post.video_url && (
              <div className="mb-2">
                <video controls width="100%" style={{ maxWidth: '300px', margin: '0 auto' }}>
                  <source src={post.video_url} type="video/mp4" />
                  Seu navegador não suporta a tag de vídeo.
                </video>
              </div>
            )}
            <div className="flex justify-end">
              <Link to={`/admin/edit-post/${post.id}`} className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-1 px-2 rounded mr-2">
                Editar
              </Link>
              <button onClick={() => handleDeletePost(post.id)} className="bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded">
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PostList;
